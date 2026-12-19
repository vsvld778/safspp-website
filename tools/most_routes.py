#!/usr/bin/env python3
"""Проверка публикации карты migrantmost.ru. Команды --check, --apply, --restore.

Предназначено для версии сайта от 19 декабря 2026 года. Редактирует только
виртуальный сервер migrantmost.ru и, при полном совпадении исходной версии,
статический скрипт редактора сайта. Правила общих include не перезаписывает.
"""
import argparse
import base64
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import signal
import stat
import subprocess
import sys
import tempfile
import time

NGDIR = Path('/etc/nginx')
BASE = Path('/srv/safspp')
SITE = BASE / 'public'
EDITOR = SITE / 'assets' / 'editorial.js'
BACKUP = BASE / '.most-routes-20261219-v1'
DOMAIN = 'migrantmost.ru'
XML_HASH = '3a9399d22085926a988bf5f4281b1b0ae54a42541e7676455f1e1af0508d8978'
ROBOTS = b'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /static/\nDisallow: /portal/\n'
WANTED = ROBOTS + b'\nSitemap: https://migrantmost.ru/sitemap.xml\n'
TAG = b'# migrantmost.ru: public sitemap v1'
INNER = b'/__most_domain_robots.txt'
UNKNOWN = 'Нельзя точно определить блок HTTPS для migrantmost.ru.'
NGINX = '/usr/sbin/nginx'
CURL = '/usr/bin/curl'


def require(ok, message=UNKNOWN):
    if not ok:
        raise RuntimeError(message)


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def read(path, private=False):
    """Only regular single-link files, and trusted owners for configuration."""
    with os.fdopen(os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK), 'rb') as f:
        st = os.fstat(f.fileno())
        require(stat.S_ISREG(st.st_mode) and st.st_nlink == 1 and st.st_size <= 4_000_000,
                'Неожиданный тип или размер файла ' + path.name)
        if private:
            require(st.st_uid == os.geteuid() and st.st_mode & 0o022 == 0,
                    'Проверьте владельца и права ' + path.name)
        data = f.read(st.st_size + 1)
        require(len(data) == st.st_size, 'Файл изменился во время проверки')
        return data, st


def trusted(path):
    real = path.resolve(strict=True)
    require(NGDIR in real.parents and NGDIR in path.parents)
    return real


def one(values, message=UNKNOWN):
    require(len(values) == 1, message)
    return values[0]


def directives(raw):
    # Quoted values, comments and escaped characters must not open new blocks.
    token = re.compile(rb"""#.*?$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[{};]|(?:\\.|[^\s{};#'"\\])+""", re.M)
    items, stack, words = [], [], []
    for m in token.finditer(raw):
        value = m[0]
        if value.startswith(b'#'):
            continue
        if value == b'}':
            require(stack and not words)
            items = stack.pop()
        elif value in (b'{', b';'):
            require(words)
            child = [] if value == b'{' else None
            items.append(([w[0] for w in words], words, child))
            words = []
            if child is not None:
                stack.append(items)
                items = child
        else:
            words.append(m)
    require(not stack and not words)
    return items


def servers(nodes):
    for w, _, inner in nodes:
        if w == [b'server'] and inner is not None:
            yield inner
        elif w == [b'http'] and inner is not None:
            yield from servers(inner)


def plan(dump):
    """Return one physical filename and its original and proposed bytes."""
    parts = list(re.finditer(rb'(?m)^# configuration file (/[^\n]+):\n', dump))
    files, matches = {}, []
    for i, part in enumerate(parts):
        raw = dump[part.end():(parts[i+1].start() if i+1 < len(parts) else len(dump))]
        p = Path(os.fsdecode(part[1]))
        files[p] = raw
        if b'migrantmost.ru' not in raw or b'server_name' not in raw:
            continue
        for group in servers(directives(raw)):
            names = [w[1:] for w, _, _ in group if w[0] == b'server_name']
            tls = any(w[0] == b'listen' and len(w)>1 and w[1].split(b':')[-1] == b'443'
                      and b'ssl' in w for w, _, _ in group)
            if not tls or not any(b'migrantmost.ru' in n for n in names):
                continue
            require(len(names) == 1 and names[0][0] == b'migrantmost.ru'
                    and set(names[0]) <= {b'migrantmost.ru', b'www.migrantmost.ru'})
            matches.append((p, raw, group))
    source, raw, group = one(matches)
    target = trusted(source)
    original, _ = read(target, True)
    require(raw.rstrip(b'\n') == original.rstrip(b'\n'), 'Конфигурация на диске изменилась')
    require(TAG not in original, 'Правило уже добавлено. Проверьте, что nginx перечитал конфигурацию.')
    effective = list(group)
    for w, _, _ in group:
        if w[0] != b'include':
            continue
        require(len(w) == 2)
        name = Path(os.fsdecode(w[1].strip(b'"' + bytes([39]))))
        if not name.is_absolute():
            name = NGDIR / name
        require(name in files, 'Неизвестное подключение в блоке сайта')
        body, _ = read(trusted(name), True)
        require(body.rstrip(b'\n') == files[name].rstrip(b'\n'))
        inc = directives(body)
        require(all(v[0] not in (b'include', b'server') for v, _, _ in inc))
        effective.extend(inc)
    require([w for w, _, _ in effective if w[0]==b'root'] == [[b'root', b'/srv/safspp/public']],
            'Корневой каталог сайта не совпал')
    require(all(w[0] not in (b'if', b'rewrite', b'return', b'error_page') for w, _, _ in effective),
            'Нестандартная переадресация на уровне сервера. Сохранена без изменений.')
    require(not any(b'sitemap.xml' in b' '.join(w) or INNER in b' '.join(w)
                    for w, _, _ in effective), 'Обнаружен существующий маршрут карты. Изменения отменены.')
    def location(*name):
        return one([inner for w, _, inner in effective if w == [b'location', *name]])
    for uri in (b'/index.html', b'/concept.pdf'):
        require(any(w[0] == b'try_files' and w[1] in (uri,b'$uri') for w, _, _ in location(b'=',uri)))
    require([w for w, _, _ in location(b'/')] == [[b'return', b'404']])
    rules = location(b'=', b'/robots.txt')
    require(all(w[0] in (b'return',b'default_type',b'charset',b'access_log',b'expires') for w, _, _ in rules),
            'Дополнительные правила robots.txt не менялись')
    literal = one([w[2] for w, _, _ in rules if w[:2] == [b'return',b'200'] and len(w)==3])
    require(literal[:1] in (b'"',b"'") and literal[-1:]==literal[:1])
    policy = literal[1:-1].replace(b'\\n', b'\n').replace(b'\\r', b'\r').replace(b'\r\n', b'\n')
    require(policy.strip() in (ROBOTS.strip(), WANTED.strip()), 'robots.txt отличается от известной версии')
    # Insert only into the named virtual server. Shared snippets and the IP fallback stay intact.
    lines = [TAG, b'location = /sitemap.xml {', b'    types { }', b'    default_type application/xml;',
             b'    try_files $uri =404;', b'}']
    if policy.strip() != WANTED.strip():
        # The existing exact /robots.txt location may come from a shared include.
        # Avoid declaring it twice. This internal location cannot be requested directly.
        lines.extend([b'rewrite ^/robots[.]txt$ ' + INNER + b' last;',
                      b'location = ' + INNER + b' {', b'    internal;', b'    types { }', b'    default_type text/plain;',
                      b'    return 200 "' + WANTED.replace(b'\n',b'\\n') + b'";', b'}'])
    pos = one([marks[0].start() for w, marks, _ in group if w[0] == b'server_name'])
    prefix = raw[raw.rfind(b'\n',0,pos)+1:pos]
    require(not prefix.strip())
    new = original[:pos] + (b'\n'+prefix).join(lines+[b'']) + original[pos:]
    directives(new)
    return target, original, new


EDITOR_OLD = '09ce1fdd5de3f5331805f9abd96dcdda7c91b8c0679be0765250bb1bea6bfe53'
EDITOR_NEW = 'e0f4366515ce0cdc43b01375ce2b4b42a45a595c794efeb49468c9a2343da8a1'
PAGE_HASH = 'a2fcdd33e9d4b6be0f1d00a80eb5d41275bcc5e796cf1123eaa99b659e5de394'
PDF_HASH = '9ffcd3bdf2c6cfdbe9e5fa1cc0485278789898677153264cf5d767cf832cf763'


def editor_plan():
    if not EDITOR.is_file() or EDITOR.resolve() != EDITOR:
        print('Редактор не найден по обычному пути. Файл пропущен.')
        return []
    old, _ = read(EDITOR)
    if sha(old) == EDITOR_NEW:
        return []
    if sha(old) != EDITOR_OLD:
        print('Версия редактора отличается от ожидаемой. Пропускаю редактор.')
        return []
    extra = """    // The legal page is part of the static release, outside the editor's page list.
    if (surface === 'site' && target === 'legal') {
      status('Правовая информация обновляется вместе с сайтом.');
      return;
    }
""".encode()
    flag = "    status('Загружаем страницу…');".encode()
    new = old.replace(flag, extra + flag)
    require(sha(new) == EDITOR_NEW, 'Проверка правки редактора не пройдена')
    return [(EDITOR, old, new)]


def nginx(*args):
    proc = subprocess.run([NGINX, *args], stdin=subprocess.DEVNULL, capture_output=True, timeout=22)
    require(proc.returncode == 0, 'Ошибка nginx ' + ' '.join(args) + '. Проверьте nginx -t.')
    return proc.stdout


def get(uri, local=True):
    args = [CURL, '-q', '--proto', '=https', '--noproxy', '*', '--max-time', '7',
            '--connect-timeout', '3', '--max-filesize', '1600000', '-sS', '-H', 'Cache-Control: no-cache']
    if local:
        args.extend(['--resolve', DOMAIN + ':443:127.0.0.1'])
    proc = subprocess.run(args + ['-w', '\n%{http_code}', 'https://' + DOMAIN + uri],
                          stdin=subprocess.DEVNULL, capture_output=True, timeout=10)
    require(proc.returncode == 0, 'Не удалось проверить HTTPS ' + uri + ' (curl ' + str(proc.returncode) + ')')
    body, _, code = proc.stdout.rpartition(b'\n')
    return int(code), body


def check_output(local, with_js):
    for uri, expected in [('/sitemap.xml', XML_HASH), ('/robots.txt', sha(WANTED)),
                          ('/', PAGE_HASH), ('/concept.pdf', PDF_HASH)] + (
                              [('/assets/editorial.js?v=1', EDITOR_NEW)] if with_js else []):
        code, data = get(uri, local)
        require(code == 200 and sha(data) == expected, uri + ' — HTTP ' + str(code) + ', проверьте содержимое')


def replace(path, prior, data):
    current, st = read(path, path != EDITOR)
    require(current == prior and path.resolve(strict=True) == path, 'Файл изменился. Остановка: ' + path.name)
    with tempfile.NamedTemporaryFile(dir=str(path.parent), prefix='.most-tmp-', delete=False) as f:
        temp = Path(f.name)
        try:
            f.write(data)
            f.flush()
            os.fchown(f.fileno(), st.st_uid, st.st_gid)
            os.fchmod(f.fileno(), stat.S_IMODE(st.st_mode) & 0o777)
            os.fsync(f.fileno())
            require(read(path, path != EDITOR)[0] == prior, 'Параллельное изменение ' + path.name)
            os.replace(temp, path)
        finally:
            if temp.exists():
                temp.unlink()


def backup(rows):
    # A single private manifest lives outside the web root. Never overwrite a previous backup.
    if not BACKUP.exists():
        BACKUP.mkdir(mode=0o700)
    st = BACKUP.lstat()
    require(stat.S_ISDIR(st.st_mode) and st.st_uid == os.geteuid() and not st.st_mode & 0o077, 'Права каталога копии')
    manifest = BACKUP / 'original.json'
    record = [{'path': str(p), 'new': sha(b), 'old': sha(a), 'data': base64.b64encode(a).decode()}
              for p, a, b in rows]
    raw = json.dumps(record, sort_keys=True).encode()
    if not manifest.exists():
        with manifest.open('xb') as f:
            f.write(raw)
            f.flush()
            os.fsync(f.fileno())
    require(read(manifest, True)[0] == raw, 'Уже существует другая резервная копия. Она сохранена.')
    print('Копия проверена:', manifest)


def restore_plan():
    st = BACKUP.lstat()
    require(stat.S_ISDIR(st.st_mode) and st.st_uid == os.geteuid() and not st.st_mode & 0o077)
    records = json.loads(read(BACKUP / 'original.json', True)[0])
    rows = []
    for row in records:
        path = Path(row['path'])
        require(path == EDITOR or path == trusted(path))
        data, _ = read(path, path != EDITOR)
        before = base64.b64decode(row['data'], validate=True)
        require(sha(before) == row['old'], 'Повреждена копия')
        if data == before:
            continue
        require(sha(data) == row['new'], 'После установки были изменения. Файл сохранён: ' + path.name)
        rows.append((path, data, before))
    return rows


def change(rows, restoring, with_js):
    applied = []
    web = any(p != EDITOR for p, _, _ in rows)
    try:
        for path, old, new in rows:
            replace(path, old, new)
            applied.append((path, old, new))
            require(read(path, path != EDITOR)[0] == new, 'Контрольная проверка записи не пройдена')
        if web:
            nginx('-t')
            nginx('-s', 'reload')
        if not restoring:
            for attempt in range(8):
                try:
                    check_output(True, with_js)
                    break
                except (RuntimeError, subprocess.TimeoutExpired) as e:
                    if attempt == 7 or isinstance(e, subprocess.TimeoutExpired) or 'curl ' in str(e):
                        raise
                    time.sleep(0.65)
    except BaseException:
        errors = []
        for path, old, new in reversed(applied):
            try:
                replace(path, new, old)
                require(read(path, path != EDITOR)[0] == old)
            except Exception:
                errors.append(path.name)
        if any(p != EDITOR for p, _, _ in applied) and not errors:
            try:
                nginx('-t')
                nginx('-s', 'reload')
            except Exception:
                errors.append('nginx')
        require(not errors, 'Проверьте восстановление (' + ', '.join(errors) + '). Копия: ' + str(BACKUP))
        if applied:
            print('Откат выполнен. Исходные файлы проверены.')
        raise


def main(mode):
    if mode == 'restore':
        rows = restore_plan()
        if rows:
            change(rows, True, False)
        print('Возвращена конфигурация до исправления. Основные файлы сайта сохранены.')
        return
    for name, expected in (('sitemap.xml', XML_HASH), ('index.html', PAGE_HASH), ('concept.pdf', PDF_HASH)):
        path = SITE / name
        require(path.resolve(strict=True) == path and sha(read(path)[0]) == expected,
                'Другая версия ' + name + '. Повторная установка сайта не выполнялась.')
    require(get('/') == (200, read(SITE / 'index.html')[0]), 'Локальный ответ главной не совпадает с выпуском')
    status, xml = get('/sitemap.xml')
    rstatus, policy = get('/robots.txt')
    print('До изменения: sitemap.xml HTTP', status, '· robots.txt HTTP', rstatus)
    require(rstatus == 200 and policy in (ROBOTS, WANTED), 'Нестандартные правила robots.txt')
    rows = []
    if status == 404:
        snapshot = nginx('-T')
        rows.append(plan(snapshot))
    else:
        require(status == 200 and sha(xml) == XML_HASH and policy == WANTED,
                'Нестандартное состояние маршрутов. Конфигурация сохранена.')
    extra = editor_plan()
    if extra:
        if get('/assets/editorial.js?v=1') == (200, extra[0][1]):
            rows += extra
        else:
            print('Сервер отдаёт другую версию редактора. Файл пропущен.')
    with_js = any(p == EDITOR for p, _, _ in rows) or (
        EDITOR.is_file() and EDITOR.resolve() == EDITOR and sha(read(EDITOR)[0]) == EDITOR_NEW)
    if rows and rows[0][0] != EDITOR:
        require(nginx('-T') == snapshot, 'Настройки nginx изменились во время проверки')
    if mode == 'check':
        print('Проверено. Файлов для изменения:', len(rows), 'Записи не было.')
        return
    if rows:
        backup(rows)
        change(rows, False, with_js)
    else:
        check_output(True, with_js)
    print('Сервер проверен. Карта сайта и robots.txt доступны. Редактор:', 'проверен' if with_js else 'пропущен')
    try:
        check_output(False, with_js)
    except Exception as exc:
        print('Локальная проверка прошла. Проверьте внешний адрес отдельно:', exc)
        return 2
    print('Готово. Публичные ответы migrantmost.ru проверены.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    for name in ('apply', 'check', 'restore'):
        group.add_argument('--' + name, dest='mode', action='store_const', const=name)
    mode = parser.parse_args().mode or 'check'
    try:
        require(os.geteuid() == 0, 'Запуск от root на сервере сайта')
        require(BASE.resolve(strict=True) == BASE and SITE.resolve(strict=True) == SITE)
        require(BASE.stat().st_uid == 0 and not BASE.stat().st_mode & 0o022, 'Нужен защищённый корень проекта')
        os.umask(0o077)
        fd = os.open(BASE, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        signal.pthread_sigmask(signal.SIG_BLOCK, {signal.SIGHUP, signal.SIGINT, signal.SIGTERM})
        sys.exit(main(mode) or 0)
    except Exception as exc:
        print('Остановка:', exc, file=sys.stderr)
        sys.exit(1)

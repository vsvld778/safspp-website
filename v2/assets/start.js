I18N.initialize(()=>{const form=document.getElementById('draft-form');if(form)draft=Object.fromEntries(new FormData(form));content=I18N.localizeData(window.SAF_CONTENT);route()});
initV2Shell();
window.addEventListener('hashchange',route);
route();

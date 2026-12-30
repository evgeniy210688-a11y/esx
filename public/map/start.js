const preferred=new URLSearchParams(location.search).get('lang')
if(preferred) localStorage.setItem('esx-map-lang',['ko','zh','ru','en','vi'].includes(preferred)?preferred:'en')

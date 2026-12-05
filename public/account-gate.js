const A=window.NovaAccount;
if(A&&await A.require()){
 const path=document.body.dataset.accountEntry;
 if(path==='workspace')await import('/app.js');
 else if(path==='board')await import('/today-board.js');
}else if(!A){location.replace('/sign-in?next='+encodeURIComponent(location.pathname+location.search));}

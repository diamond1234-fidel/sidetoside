import{TESTS}from'./physics/tests.js';
onmessage=e=>{const i=e.data;let rows;try{rows=TESTS[i].run().map(r=>({what:r.what,got:r.got,ok:!!r.ok,ref:r.ref}))}catch(x){rows=[{what:'Test stopped',got:String(x.message||x),ok:false,ref:''}]}postMessage({i,rows})};

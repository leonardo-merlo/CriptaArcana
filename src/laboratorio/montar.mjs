// Build opcional. Falhar de forma explícita se uma junção do jogo for renomeada.
export function buildLab(html,read){
  function insert(at,value,last=false){
    const i=last?html.lastIndexOf(at):html.indexOf(at);
    if(i<0||(!last&&i!==html.lastIndexOf(at)))throw Error('Rever montagem do laboratório em '+at);
    html=html.slice(0,i)+value+html.slice(i+at.length);
  }
  insert('<title>Cripta Arcana</title>','<title>Laboratório · Cripta Arcana</title>');
  insert('<body>','<body class="lab-mode">'+read('src/laboratorio/painel.html'));
  insert('</style>\n</head>'.replace('\n',html.includes('</style>\r\n</head>')?'\r\n':'\n'),read('src/laboratorio/painel.css')+'</style></head>');
  insert("const salaTeste = new URLSearchParams(location.search).has('sala');",
    "if(location.protocol!=='file:'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname))throw Error('Laboratório apenas local');const salaTeste=true;");
  insert("const expedicao=salaTeste&&new URLSearchParams(location.search).has('expedicao');","const expedicao=true;");
  insert('if (!updateTechnique(e,actionDt,c)', 'if (!e.labStatic && !updateTechnique(e,actionDt,c)');
  insert('requestAnimationFrame(frame);',read('src/laboratorio/controle.js'),true);
  return html;
}

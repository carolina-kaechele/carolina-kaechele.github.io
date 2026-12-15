// Datos FICTICIOS para la demo del portfolio. Empresas, ofertas y candidaturas inventadas.
(() => {
  const dia = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const P = [["P1","Mutuas / absentismo","RRHH"],["P2","Nóminas / administración de personal","RRHH"],["P3","Implantación software RRHH","HR Tech"],["P4","Onboarding / Customer Success","HR Tech"],["P5","Soporte funcional / ERP","HR Tech"],["P6","HRIS / HR operations","HR Tech"],["P7","Analista funcional / PO junior","Proyectos"],["P8","Selección en ETT / consultora","RRHH"],["P9","Administración de obra / CAE","RRHH"],["P10","QA manual junior","IT"],["P11","Desarrollo junior Android/Kotlin/Java","IT"],["P12","IA y automatización junior","IT"],["P13","Selección y desarrollo in-house","RRHH"],["P14","Puestos con CFGS DAM","IT"]].map(([id,nombre,linea])=>({id,nombre,linea}));
  const o = (id, titulo, empresa, ubicacion, modalidad, zona, km, encaje, perfiles, linea, a_favor, en_contra, fuente, d, extra = {}) =>
    ({ id, titulo, empresa, ubicacion, modalidad, zona, km, encaje, perfiles, linea, a_favor, en_contra, fuente, url: "", publicada: dia(d - 1), encontrada: dia(d), estado: d === 0 ? "Nueva" : "Vista", ...extra });
  window.RADAR = {
    resumen: {
      generado: new Date().toISOString(), perfil: { origen: "Flix", radio_cerca_km: 60, perfiles: P },
      fuentes: {
        "Talentia Cloud (empleo)": { ok: dia(0), fallos: 0, error: "", ofertas: 14 },
        "Grupo Ribera Servicios": { ok: dia(0), fallos: 0, error: "", ofertas: 3 },
        "Nexo Digital": { ok: dia(0), fallos: 0, error: "", ofertas: 9 },
        "Mutua del Ebre": { ok: dia(-1), fallos: 1, error: "Tiempo de espera agotado", ofertas: 2 },
        "Alertas por email": { ok: dia(0), fallos: 0, error: "", ofertas: 6 },
      },
    },
    ofertas: [
      o("d1","Técnico/a de administración de personal","Grupo Ribera Servicios","Móra d'Ebre","Presencial","Cerca",15,86,["P2"],"RRHH","Nóminas y Seguridad Social; experiencia en absentismo; a 15 km.","Piden un software de nómina concreto.","Alerta por email",0),
      o("d2","Onboarding Specialist (software de RRHH)","Talentia Cloud","España","Remoto","Remoto",null,81,["P4","P3"],"HR Tech","Implantación de software de RRHH; formación de usuarios; perfil funcional.","Valoran inglés B2 (en preparación).","Web de la empresa",0),
      o("d3","Gestor/a de absentismo","Mutua del Ebre","Tortosa","Híbrido","Cerca",48,78,["P1"],"RRHH","Gestión de bajas e incapacidad temporal; trato con plantilla.","Catalán C1 obligatorio.","Portal de empleo",-1,{inscritos:"23"}),
      o("d4","Analista funcional junior","Nexo Digital","Lleida","Híbrido","Lejos",95,72,["P7"],"Proyectos","Analista funcional de un software de nóminas; Scrum.","Piden 2 años en consultoría tecnológica.","Web de la empresa",-1),
      o("d5","Soporte funcional N1 · ERP","Sistemas Delta","España","Remoto","Remoto",null,64,["P5"],"HR Tech","Microsoft Dynamics y Holded; enlace entre sistemas.","Turnos de tarde.","Alerta por email",0,{aviso:"Empresa sin web verificable: revisar antes de postular"}),
      o("d6","Desarrollador/a Android junior","Apps del Delta","Amposta","Híbrido","Cerca",58,61,["P11","P14"],"IT","Kotlin en prácticas; CFGS DAM.","Piden Jetpack Compose avanzado.","Portal de empleo",0,{dam:true}),
      o("d7","Técnico/a de automatización con IA (junior)","Nexo Digital","España","Remoto","Remoto",null,58,["P12"],"IT","n8n, FastAPI y agentes con LLM (bootcamp).","Valoran experiencia en producción.","Web de la empresa",-2,{republicada:true}),
      o("d8","Consultor/a de selección","Talento Ebre ETT","Reus","Presencial","Lejos",72,52,["P8"],"RRHH","Selección de ciclo completo.","Objetivos comerciales.","Portal de empleo",-2),
      o("d9","QA manual junior","Sistemas Delta","Barcelona","Presencial","Lejos",160,40,["P10"],"IT","Pruebas de aplicaciones en el CFGS.","Presencial en Barcelona.","Portal de empleo",-3,{dam:true}),
    ],
  };
  window.TRACKER_DEMO = [
    { empresa: "Talentia Cloud", puesto: "Implantación de software de RRHH", estado: "entrevista", fuente: "Web de la empresa", fechaAplicacion: dia(-9), proximaAccion: "Segunda entrevista", fechaAccion: dia(3) },
    { empresa: "Grupo Ribera Servicios", puesto: "Administración de personal", estado: "aplicado", fuente: "Alerta por email", fechaAplicacion: dia(-2), proximaAccion: "Seguimiento por email", fechaAccion: dia(5), radarId: "d1" },
    { empresa: "Nexo Digital", puesto: "Soporte funcional", estado: "proceso", fuente: "Portal de empleo", fechaAplicacion: dia(-12), proximaAccion: "Prueba técnica", fechaAccion: dia(1) },
    { empresa: "Mutua del Ebre", puesto: "Técnica de absentismo", estado: "aplicado", fuente: "Portal de empleo", fechaAplicacion: dia(-15), proximaAccion: "Llamar para preguntar", fechaAccion: dia(-2) },
    { empresa: "Apps del Delta", puesto: "Prácticas Android", estado: "oferta", fuente: "Portal de empleo", fechaAplicacion: dia(-20), proximaAccion: "Responder a la oferta", fechaAccion: dia(2) },
    { empresa: "Talento Ebre ETT", puesto: "Técnica de selección", estado: "rechazado", fuente: "Portal de empleo", fechaAplicacion: dia(-25) },
  ];
})();

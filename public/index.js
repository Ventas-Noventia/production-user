function loginForm(auth,session){
  main.innerHTML=`<form class="box login" id="login"><span class="brand"><img src="logo.webp" alt="Noventia" width="1536" height="1024"></span><h1>Iniciar sesión</h1><p>Accede al panel de productividad.</p><label>Correo electrónico<span class="field">${icon("envelope")}<input type="email" name="mail" required autocomplete="username" placeholder="tu@correo.com"></span></label><label>Contraseña<span class="field">${icon("lock")}<input name="pass" type="password" required autocomplete="current-password" placeholder="Tu contraseña"></span></label>${submit('Entrar')}</form>`
  $('login').onsubmit=async function(e){
   e.preventDefault()
   try{await auth.signInWithEmailAndPassword(session,this.mail.value,this.pass.value)}catch{notice('No se pudo iniciar sesión. Verifica tus datos y conexión.')}
  }
}

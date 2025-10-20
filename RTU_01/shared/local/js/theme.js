(function(){
    var key  = 'rtu-theme',
        init = localStorage.getItem(key) || 'light';

    var btn  = document.getElementById('themeToggle'),
        lbl  = document.getElementById('themeLabel'),
        logo = document.getElementById('logo');

    function sync(){
        var dark = document.body.classList.contains('dark');
        if (lbl)  lbl.textContent = dark ? 'Light Mode' : 'Dark Mode';
        if (logo) logo.src = dark ? "../images/LYNXLOGO_white.svg" : "../images/LYNXLOGO.svg";
        
        if(dark) {
            document.querySelectorAll('[data-darkable="yes"]').forEach(el => {
                el.classList.add("dark");
            });
        }else{
            document.querySelectorAll('[data-darkable="yes"]').forEach(el => {
                el.classList.remove("dark");
            });
        }
    }

    if (init === 'dark') document.body.classList.add('dark');

    if (btn){
        btn.addEventListener('click', function(){
            document.body.classList.toggle('dark');
            localStorage.setItem(key, document.body.classList.contains('dark') ? 'dark' : 'light');
            sync();
        });
    }

    sync();
})();

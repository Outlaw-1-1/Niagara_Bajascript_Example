require([
    'baja!',
    'baja!control:NumericOverride,control:BooleanOverride,control:EnumOverride,control:Override,control:ControlPoint,baja:Double'], function (
    baja,
    types) {

    const points = [
        { id:'SpaceTemp', ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/HardPoints/SpaceTemp', cv:"", sts:""},
        /* HARDPOINTS */
        { id:'SupFan_SS',  ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/HardPoints/SupFan_SS', cv:"", sts:""},
        { id:'Cool01_SS',  ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/HardPoints/Cool01_SS', cv:"", sts:""},
        { id:'Cool02_SS',  ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/HardPoints/Cool02_SS', cv:"", sts:""},
        { id:'Heat01_SS',  ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/HardPoints/Heat01_SS', cv:"", sts:""},
        { id:'Heat02_SS',  ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/HardPoints/Heat02_SS', cv:"", sts:""},
        { id:'Safety_Out', ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/HardPoints/Safety_Out', cv:"", sts:""},
        { id:'Safety_In',  ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/HardPoints/Safety_In',  cv:"", sts:""},
        /* SETPOINTS */
        { id:'Space_Stpt',    ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/RTU_Setpoints/Space_Stpt', cv:"", sts:""},
        { id:'Deadband_Stpt', ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/RTU_Setpoints/Deadband_Stpt', cv:"", sts:""},
        { id:'Enabled',       ord:'station:|slot:/Drivers/OnyxxNetwork/RTU_1/points/RTU_Setpoints/Enabled', cv:"", sts:""},
    ];
    const sub = new baja.Subscriber();
    const $ = function(id){ return document.getElementById(id); };
    const dp = [];
    const stsdp = [];
    const lamps = [];
    document.querySelectorAll('[id^="lamp-"]').forEach(el => {
        lamps.push(el);
    });
    document.querySelectorAll('[data-display="true"]').forEach(el => {
        dp.push(el);
    });
    document.querySelectorAll('[data-sts="true"]').forEach(el => {
        stsdp.push(el);
    });
    dp.forEach(function(d){
        var o = d.getAttribute('data-point');
    })

    points.forEach(function(point){
        baja.Ord.make(point.ord).get({ subscriber: sub })
            .then(function(p) {
                paint(point, p);
            });
    })

    function paint(point, p){
        if(typeof p.getOut().getValue() === "number"){
            point.cv = p.getOut().getValue().toFixed(1);
        }else{
            point.cv = p.getOut().getValue();
            point.sts = p.getOut().getStatusDisplay();
        }
        dp.forEach(function(p) {
            if (p.getAttribute('data-point') === point.id) {
                p.textContent = point.cv;
            }
        })
        stsdp.forEach(function(p) {
            if (p.getAttribute('data-point') === point.id) {
                p.textContent = point.sts;
            }
        })
        lamps.forEach(function(lamp){
            if (lamp.getAttribute('data-point') === point.id) {
                if (point.cv == true){
                    lamp.setAttribute("class", "lamp on");
                }else{
                    lamp.setAttribute("class", "lamp");
                }
            }
        })
        document.getElementById('overallInfo').textContent = 'Initalized';
    }

    function painter(point) {
        const match = dp.find(el => el.getAttribute('data-point') === point.id);
        const stsmatch = stsdp.find(el => el.getAttribute('data-point') === point.id && el.getAttribute('data-sts') === 'true');
        if (match) match.textContent = String(point.cv);
        if (stsmatch) stsmatch.textContent = String(point.sts);
        lamps.forEach(lamp => {
            if (lamp.getAttribute('data-point') === point.id) {
                lamp.className = (point.cv === true || point.cv === 'true') ? 'lamp on' : 'lamp';
                if (point.sts.includes('overridden')) {
                    lamp.className = 'lamp override';
                }
            }
        });
        stsdp.forEach(d => {
            if (d.getAttribute('data-point') === point.id) {
                d.textcontent = point.sts;
            }
        });

    }

    function setBoolean(id, val, action){
        var point;
        if(id!=null){
            point = points.find(point => point.id === id);
        }
        baja.Ord.make(point.ord).get()
            .then(function(p) {
                if(action=="auto"){
                    console.log("SETTING TO AUTO");
                    return p.invoke({ slot: 'auto'});
                }else {
                    const overrideVal = baja.$("control:BooleanOverride", {});
                    return p.invoke({
                        slot: action,
                        value: overrideVal
                    });
                }
            })
    }

    function setNumeric(id, action, dir){
        var val = points.find(point => point.id === id).cv;
        var point;
        if(id!=null){
            point = points.find(point => point.id === id);
        }
        baja.Ord.make(point.ord).get()
            .then(function(p) {
                if(dir==="+"){
                    return p.invoke({
                        slot: action,
                        value: Number(val)+1
                    });
                }else if (dir==="-"){
                    return p.invoke({
                        slot: action,
                        value: Number(val)-1
                    });
                }

            })
    }

    sub.attach('changed', function(prop) {
        if (prop.getName() === 'out') {
            var val = prop.$val.getValue();
            var rval = prop.$val.getStatusDisplay();
            const cName = prop.$val.$parent.$propInParent.$displayName;
            const q = points.find(point => point.id === cName);
            if(typeof val === "number"){
                val = val.toFixed(1);
            }
            q.cv = val;
            q.sts = rval;
            painter(q);
            document.getElementById('overallInfo').textContent = 'Live Data';
            const mode = document.getElementById('overallMode');
            const coolOneCurMode = document.getElementById('value-Cool01_SS').textContent;
            const coolTwoCurMode = document.getElementById('value-Cool02_SS').textContent;
            const heatOneCurMode = document.getElementById('value-Heat01_SS').textContent;
            const heatTwoCurMode = document.getElementById('value-Heat02_SS').textContent;
            const supFan = document.getElementById('value-SupFan_SS').textContent;
            //Expected modes
            if(supFan.includes('false')){
                mode.textContent = 'Stopped'
            }else if(coolOneCurMode.includes('true') && coolTwoCurMode.includes('false') && heatOneCurMode.includes('false') && heatTwoCurMode.includes('false') && supFan.includes('true')){
                mode.textContent = 'Cooling Stage 1'
            }else if(coolOneCurMode.includes('false') && coolTwoCurMode.includes('true') && heatOneCurMode.includes('false') && heatTwoCurMode.includes('false') && supFan.includes('true')) {
                mode.textContent = 'Cooling Stage 2'
            }else if(coolOneCurMode.includes('true') && coolTwoCurMode.includes('true') && heatOneCurMode.includes('false') && heatTwoCurMode.includes('false') && supFan.includes('true')){
                mode.textContent = 'Cooling Stage 1 & 2'
            }else if(coolOneCurMode.includes('false') && coolTwoCurMode.includes('false') && heatOneCurMode.includes('true') && heatTwoCurMode.includes('false') && supFan.includes('true')){
                mode.textContent = 'Heating Stage 1'
            }else if(coolOneCurMode.includes('false') && coolTwoCurMode.includes('false') && heatOneCurMode.includes('false') && heatTwoCurMode.includes('true') && supFan.includes('true')){
                mode.textContent = 'Heating Stage 2'
            }else if(coolOneCurMode.includes('false') && coolTwoCurMode.includes('false') && heatOneCurMode.includes('true') && heatTwoCurMode.includes('true') && supFan.includes('true')) {
                mode.textContent = 'Heating Stage 1 & 2'
            }else if(coolOneCurMode.includes('true') || coolTwoCurMode.includes('true') && heatOneCurMode.includes('true') || heatTwoCurMode.includes('true') && supFan.includes('true')){
                    mode.textContent = 'Heating And Cooling'
            }else if(coolOneCurMode.includes('false') && coolTwoCurMode.includes('false') && heatOneCurMode.includes('false') && heatTwoCurMode.includes('false') && supFan.includes('true')){
                mode.textContent = 'Running'
            }
        }
    });

    function toUi(math){
        const el = document.getElementById('thermoSp');
        el.textContent = math.includes('+') ? Number(el.textContent) + 1 : Number(el.textContent) - 1 ;
    }

    document.addEventListener('click', function(e){
        if(e.target.tagName == 'BUTTON'){
            var el = e.target;
            var action = el.getAttribute('data-invoke');
            var type = el.getAttribute('data-datatype');
            var point = el.getAttribute('data-point');
            var dir = el.getAttribute('data-dir');
            if(type === 'number'){
                toUi(el.textContent);
                setNumeric(point, 'set', dir);
            }else if(action === 'active' && type!== 'number'){
                setBoolean(el.id, true, 'active', el);
            }else if (action === 'auto' && type!== 'number'){
                setBoolean(el.id, null, 'auto', el)
            }else{
                setBoolean(el.id, false, 'inactive', el);
            }
        }
    });

    window.addEventListener('beforeunload', function() {
        try{
            sub.unsubscribeAll();
            sub.dispose;
        }catch(e){
            console.log("Error disposing subscriber: " + e);
        }
    });
})
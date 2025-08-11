console.log('[threejs plugin] File loaded');

var krpanoplugin = function () {
  var local = this;
  var krpano = null;
  var plugin = null;

  // Helper: nạp script động
  function loadScript(src, onload, onerror) {
    var s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = onload;
    s.onerror = onerror || function () { krpano && krpano.trace(2, '[threejs plugin] failed to load ' + src); };
    document.head.appendChild(s);
  }

  function ensureThree(cb) {
    if (window.THREE) return cb();
    // Nạp từ CDN nếu chưa có THREE toàn cục
    krpano && krpano.trace(0, '[threejs plugin] loading THREE from CDN...');
    loadScript('https://unpkg.com/three@0.158.0/build/three.min.js', function () {
      cb();
    });
  }

  local.registerplugin = function (krpano_interface, plugin_path, plugin_object) {
    krpano = krpano_interface;
    plugin = plugin_object; // là 'local'

    // Đăng ký thuộc tính để có thể đọc qua krpano.get()
    if (typeof local.registerattribute === 'function') {
      local.registerattribute('ready', false);
      local.registerattribute('dom', null);
      local.registerattribute('scene_js', null);
      local.registerattribute('camera_js', null);
      local.registerattribute('renderer_js', null);
      // alias tên cũ
      local.registerattribute('scene', null);
      local.registerattribute('camera', null);
      local.registerattribute('renderer', null);
      local.registerattribute('THREE', null);
    }

    // Cài getter để trả về object JS thực
    if (typeof local.registerSetterGetter === 'function') {
      local.registerSetterGetter('scene_js', null, function () { return plugin && plugin.scene || null; });
      local.registerSetterGetter('camera_js', null, function () { return plugin && plugin.camera || null; });
      local.registerSetterGetter('renderer_js', null, function () { return plugin && plugin.renderer || null; });
      local.registerSetterGetter('dom', null, function () { return plugin && plugin.renderer && plugin.renderer.domElement || null; });
      // alias
      local.registerSetterGetter('scene', null, function () { return plugin && plugin.scene || null; });
      local.registerSetterGetter('camera', null, function () { return plugin && plugin.camera || null; });
      local.registerSetterGetter('renderer', null, function () { return plugin && plugin.renderer || null; });
      local.registerSetterGetter('THREE', null, function () { return window.THREE || null; });
    }

    // Đảm bảo THREE sẵn sàng rồi mới init
    ensureThree(initThree);
  };

  function initThree() {
    try {
      plugin.THREE = window.THREE;
      if (!plugin.THREE) {
        krpano.trace(1, '[threejs plugin] THREE not found on window even after load');
        return;
      }

      // Setup threeJS cơ bản
      plugin.scene = new plugin.THREE.Scene();
      plugin.camera = new plugin.THREE.PerspectiveCamera(75, 1, 0.1, 1000);
      plugin.renderer = new plugin.THREE.WebGLRenderer({ antialias: true });
      plugin.domElement = plugin.renderer.domElement;

      // Thêm cube test để dễ nhận biết plugin hoạt động
      var geometry = new plugin.THREE.BoxGeometry(1, 1, 1);
      var material = new plugin.THREE.MeshBasicMaterial({ color: 0x00ff00 });
      var cube = new plugin.THREE.Mesh(geometry, material);
      plugin.scene.add(cube);
      plugin.camera.position.z = 5;

      // Render loop
      function animate() {
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
        plugin.renderer.render(plugin.scene, plugin.camera);
        requestAnimationFrame(animate);
      }
      animate();

      // Xuất các thuộc tính ra plugin object
      local.ready = true;
      // đặt qua krpano.set để get() luôn thấy được
      if (krpano && typeof krpano.set === 'function') {
        krpano.set('plugin[threejs].ready', true);
      }

      krpano && krpano.trace(0, '[threejs plugin] registered and ready');
    } catch (e) {
      krpano && krpano.trace(2, '[threejs plugin] init error: ' + e.message);
    }
  }

  local.unloadplugin = function () {
    // Dọn tài nguyên khi plugin bị hủy
    if (krpano && krpano.plugins) delete krpano.plugins['threejs'];
    krpano = null;
    plugin = null;
  };
};

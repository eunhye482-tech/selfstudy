// 음성 파일 주소. 비워 두면 지금처럼 이 사이트의 파일을 씁니다.
// 파일 저장소로 옮긴 뒤에는 저장소 주소를 '/'로 끝나게 넣으세요. 예: 'https://selfstudy-audio.계정.workers.dev/'
window.MEDIA_BASE = '';
(function () {
  var root = new URL('./', document.currentScript.src);
  var moved = /^(grade[123]\/media\/audio\/|media\/pronunciation\/|class\/audio\/)/;
  // 옮긴 음성 파일만 저장소 주소로 바꾸고, 나머지 주소는 그대로 돌려줍니다.
  window.mediaUrl = function (path, from) {
    var url = new URL(path, from || location.href);
    if (!window.MEDIA_BASE || url.origin !== root.origin) return url.href;
    if (url.pathname.indexOf('/4/audio/') === 0) return window.MEDIA_BASE + url.pathname.slice(1);
    if (url.pathname.indexOf(root.pathname) !== 0) return url.href;
    var rel = url.pathname.slice(root.pathname.length);
    return moved.test(rel) ? window.MEDIA_BASE + rel : url.href;
  };
})();

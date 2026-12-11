/* 有声书迷你播放器：播放/进度/倍速/下载，避免手机原生控件的浮层重叠 */
(() => {
  if (window.JXAudio) return;

  const CSS = `
.jx-mini{display:flex;align-items:center;gap:.45rem;padding:0 0 .85rem;}
.jx-mini__play{flex:0 0 auto;width:2rem;height:2rem;border-radius:50%;border:1px solid var(--jade,#2f5d4e);background:var(--jade,#2f5d4e);color:#fff;font-size:.8rem;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;}
.jx-mini__play:active{opacity:.8}
.jx-mini__seek{flex:1 1 auto;min-width:0;height:1.4rem;accent-color:var(--jade,#2f5d4e);}
.jx-mini__time{flex:0 0 auto;font-size:.72rem;color:var(--ink-soft,#5c6b64);font-variant-numeric:tabular-nums;min-width:2.6rem;text-align:right;}
.jx-mini__rate{flex:0 0 auto;font-size:.72rem;padding:.1rem .1rem;border:1px solid var(--line,#d8ded9);border-radius:.35rem;background:transparent;color:inherit;}
.jx-mini a.jx-mini__dl{flex:0 0 auto;width:1.5rem;min-width:1.5rem;height:1.5rem;min-height:0;padding:0;margin:0;display:flex;align-items:center;justify-content:center;border:1px solid var(--line,#d8ded9);border-radius:.3rem;color:var(--ink-soft,#5c6b64);text-decoration:none;font-size:.8rem;line-height:1;grid-template-columns:none;}
@media (max-width:420px){.jx-mini{gap:.35rem}.jx-mini__time{min-width:2.1rem}.jx-mini__rate{padding:0 .05rem}}
`;

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const fmt = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    return m + ':' + String(r).padStart(2, '0');
  };

  let current = null;

  function build(host) {
    const src = host.dataset.src || '';
    const dl = host.dataset.dl || '';
    host.classList.add('jx-mini');
    host.innerHTML = '';

    const audio = document.createElement('audio');
    audio.preload = 'metadata';
    audio.src = src;

    const play = document.createElement('button');
    play.className = 'jx-mini__play';
    play.type = 'button';
    play.setAttribute('aria-label', '播放');
    play.textContent = '▶';

    const seek = document.createElement('input');
    seek.className = 'jx-mini__seek';
    seek.type = 'range';
    seek.min = '0';
    seek.max = '1000';
    seek.value = '0';
    seek.setAttribute('aria-label', '播放进度');

    const time = document.createElement('span');
    time.className = 'jx-mini__time';
    time.textContent = '0:00';

    const rate = document.createElement('select');
    rate.className = 'jx-mini__rate';
    rate.setAttribute('aria-label', '播放速度');
    [0.75, 1, 1.25, 1.5, 1.75, 2].forEach((v) => {
      const o = document.createElement('option');
      o.value = String(v);
      o.textContent = v + '×';
      if (v === 1) o.selected = true;
      rate.appendChild(o);
    });

    host.appendChild(play);
    host.appendChild(seek);
    host.appendChild(time);
    host.appendChild(rate);
    if (dl) {
      const a = document.createElement('a');
      a.className = 'jx-mini__dl';
      a.href = dl;
      a.setAttribute('download', '');
      a.setAttribute('aria-label', '下载音频');
      a.textContent = '↓';
      host.appendChild(a);
    }

    play.addEventListener('click', () => {
      if (audio.paused) {
        if (current && current !== audio) current.pause();
        current = audio;
        audio.play();
      } else {
        audio.pause();
      }
    });

    audio.addEventListener('play', () => { play.textContent = '❚❚'; play.setAttribute('aria-label', '暂停'); });
    audio.addEventListener('pause', () => { play.textContent = '▶'; play.setAttribute('aria-label', '播放'); });
    audio.addEventListener('ended', () => { play.textContent = '▶'; seek.value = '1000'; });
    audio.addEventListener('loadedmetadata', () => {
      time.textContent = fmt(audio.currentTime);
      seek.value = audio.duration ? String((audio.currentTime / audio.duration) * 1000) : '0';
    });
    audio.addEventListener('timeupdate', () => {
      if (audio.duration) seek.value = String((audio.currentTime / audio.duration) * 1000);
      time.textContent = fmt(audio.currentTime);
    });
    seek.addEventListener('input', () => {
      if (audio.duration) audio.currentTime = (Number(seek.value) / 1000) * audio.duration;
      time.textContent = fmt(audio.currentTime);
    });
    rate.addEventListener('change', () => { audio.playbackRate = Number(rate.value); });
  }

  window.JXAudio = {
    init(root) {
      (root || document).querySelectorAll('[data-jx-audio]').forEach((el) => {
        if (!el.dataset.ready) {
          el.dataset.ready = '1';
          build(el);
        }
      });
    },
  };

  document.addEventListener('DOMContentLoaded', () => window.JXAudio.init());
})();

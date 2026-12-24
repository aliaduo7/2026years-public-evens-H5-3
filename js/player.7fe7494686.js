'use strict'
const $ = q => document.querySelector(q), app = $('#app'), stage = $('#stage'), figure = $('#figure'), head = $('#head'), panel = $('dialog'), content = $('#content'), spin = $('#spin'), ctx = $('#effects').getContext('2d')
const reduce = matchMedia('(prefers-reduced-motion: reduce)'), num = i => String(i).padStart(2, '0')
const icon = id => '<svg aria-hidden="true"><use href="#i-' + id + '"/></svg>'
const effects = [
    [['star', 73, 18], ['star', 61, 59]],
    [['bubble', 48, 44], ['bubble', 75, 38], ['bubble', 81, 54], ['star', 81, 36]],
    [['star', 49, 13], ['star', 74, 45], ['star', 17, 56]],
    [['check', 22, 25], ['check', 22, 40], ['check', 22, 54], ['star', 44, 66]],
    [['sun', 68, 3], ['air', 47, 40], ['air', 51, 42], ['air', 55, 41]],
    [['window', 9, 47], ['star', 24, 17], ['star', 66, 26]],
    [['signal', 64, 44], ['star', 26, 25], ['star', 78, 65]],
    [['lens', 49, 47], ['star', 75, 21], ['star', 23, 66]],
    [['scan', 12, 45], ['star', 60, 33], ['star', 16, 26]],
    [['orbit', 8, 9], ['star', 61, 47], ['star', 76, 72]],
    [['chip', 37, 13], ['spark', 21, 38], ['spark', 77, 38], ['star', 62, 16]]
]
document.querySelector('#disc').style.backgroundImage = 'url(' + data.disc + ')'
document.querySelector('#art').style.backgroundImage = 'url(' + data.scenes[0] + ')'
const grain = document.createElement('canvas'); grain.width = grain.height = 144
const gc = grain.getContext('2d'), img = gc.createImageData(144, 144)
for (let k = 0; k < img.data.length; k += 4) { img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.random() * 255; img.data[k + 3] = 255 }
gc.putImageData(img, 0, 0); document.documentElement.style.setProperty('--grain', 'url(' + grain.toDataURL() + ')')
let index = 0
let toastTimer
function toast(message) {
    const el = $('#toast'); el.textContent = message; el.style.opacity = 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.style.opacity = 0, 1400)
}
function animate(el, frames, duration) {
    if (!reduce.matches) el.animate(frames, { duration, easing: 'cubic-bezier(.2,.65,.22,1)' })
}
;
let homeReady = false
let warmTimer, assetVersion = 0
const pictureCache = new Map()
function prime(src) {
    if (pictureCache.has(src)) return pictureCache.get(src)
    const img = new Image()
    img.fetchPriority = 'low'
    const loaded = new Promise(resolve => {
        img.onload = img.onerror = () => {
            if (!img.naturalWidth) pictureCache.delete(src)
            resolve(img)
        }
    })
    pictureCache.set(src, loaded)
    img.src = src
    return loaded
}
function cancelWarmup() {
    clearTimeout(warmTimer)
    ++assetVersion
}
function planAssets() {
    cancelWarmup()
    if (!homeReady || mode === 'report') return
    const version = assetVersion
    const limited = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '')
    const first = index || 1, next = first % N + 1, prev = wrap(first - 2) + 1
    const stillHere = () => assetVersion === version && !document.hidden
    retainRecordings(new Set(index ? [first, next, prev] : [first, next]))
    // Avoid downloading an entire playlist while the user scrolls.
    warmTimer = setTimeout(async () => {
        if (!stillHere()) return
        if (mode === 'quiz' && isPrompt() && index === 1) prime(data.scenes[1])
        if (index && voiceOn && isPrompt() && !limited) recording(first)
        if (limited) return
        if (!index) {
            if (done() === N) prime(data.sleeve)
            await Promise.all([prime(data.scenes[1]), prime(data.pair)])
            if (!stillHere()) return
            if (voiceOn) await recording(1).bytes
            if (!stillHere()) return
        } else if (mode === 'quiz' && done() >= N - 2) {
            prime(data.sleeve); prime(data.reward)
        }
        if (index) prime(data.scenes[prev])
        await prime(data.scenes[next])
        if (!stillHere()) return
        if (voiceOn) recording(next)
    }, index ? 320 : 950)
}
;
// A short syncopated instrumental loop. Schedule against the audio clock so
// frame-rate changes during record motion do not affect the beat.
const musicButton = $('#music'), voiceButton = $('#voice')
let musicOn = true, voiceOn = true, ac, bed, bus, analyser, wave, clip, voiceGain, voiceTimer, turn = 0
let timer, nextTime = 0, step = 0, noise
const tick = 60 / 108 / 4
const pitch = key => 440 * 2 ** ((key - 69) / 12)
const changes = [
    [38, 54, 57, 61, 64], [37, 52, 56, 57, 61], [35, 50, 54, 57, 61], [33, 49, 52, 57, 59],
    [31, 47, 50, 54, 57], [35, 50, 54, 57, 62], [40, 55, 59, 62, 66], [33, 52, 55, 59, 61]
]
const hooks = [
    [0, 73, 76, 0, 0, 74, 0, 0], [0, 0, 73, 0, 69, 0, 0, 0],
    [0, 66, 69, 0, 0, 73, 0, 71], [0, 0, 0, 69, 0, 0, 0, 0],
    [0, 71, 74, 0, 0, 76, 0, 78], [0, 0, 76, 0, 74, 0, 0, 0],
    [0, 67, 71, 0, 74, 0, 76, 0], [0, 0, 73, 0, 0, 69, 0, 0]
]
function tone(t, f, d, v, type = 'sine', attack = .006, end = 0) {
    const o = ac.createOscillator(), g = ac.createGain()
    o.type = type; o.frequency.setValueAtTime(f, t)
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + .096)
    g.gain.setValueAtTime(.00001, t); g.gain.linearRampToValueAtTime(v, t + attack)
    g.gain.exponentialRampToValueAtTime(.00004, t + d)
    o.connect(g); g.connect(bed); o.start(t); o.stop(t + d + .01)
}
function hit(t, f, d, v, q = .65) {
    const o = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain()
    o.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q
    g.gain.setValueAtTime(.00001, t); g.gain.linearRampToValueAtTime(v, t + .002); g.gain.exponentialRampToValueAtTime(.00001, t + d)
    o.connect(b); b.connect(g); g.connect(bed); o.start(t, (step % 13) * .028); o.stop(t + d)
}
function groove(n, t) {
    const bar = Math.floor(n / 16) % 8, k = n % 16, ch = changes[bar]
    if (k % 4 === 0 || (bar % 2 === 1 && k === 10)) {
        tone(t, 147, .285, k === 10 ? .14 : .26, 'sine', .002, 48)
        hit(t, 2400, .038, .044)
    }
    if (k === 4 || k === 12) {
        hit(t, 1550, .18, .146, 1); hit(t + .014, 2350, .15, .067); tone(t, 192, .105, .04)
    }
    if (k % 4 === 2) hit(t, 8300, k === 14 ? .155 : .108, .07)
    if (k % 4 === 0 || k === 7 || k === 15) hit(t, 7100, .048, .03)
    if ([0, 3, 6, 8, 11, 14].includes(k)) {
        const key = ch[0] + (k === 3 ? 12 : k === 11 ? 7 : 0)
        tone(t, pitch(key), k === 3 ? .23 : .435, .153, 'triangle')
        tone(t, pitch(key + 12), .25, .044)
    }
    if ([0, 6, 10, 15].includes(k)) {
        const dur = k === 0 ? 1.65 : k === 15 ? .29 : .61
        ch.slice(1).forEach((key, j) => {
            tone(t + j * .008, pitch(key), dur, .051, 'sine', .014)
            tone(t + j * .008, pitch(key + 12), dur * .57, .012, 'triangle', .01)
            if (k === 0) tone(t + .04, pitch(key) * 1.003, 2.38, .024, 'triangle', .19)
        })
    }
    if (k % 2 === 0) {
        const lead = hooks[bar][k / 2]
        if (lead) {
            tone(t, pitch(lead), .86, .071, 'sine', .009)
            tone(t, pitch(lead + 12), .27, .016, 'sine')
            tone(t + tick * 3, pitch(lead), .44, .018)
        }
    }
}
function schedule() {
    if (!musicOn || document.hidden || ac.state !== 'running') return
    if (nextTime < ac.currentTime - .03) nextTime = ac.currentTime + .018
    while (nextTime < ac.currentTime + .19) {
        groove(step, nextTime + (step % 2 ? .012 : 0)); step = (step + 1) % 128; nextTime += tick
    }
}
const musicGain = 10 ** (3 / 20) // +3 dB to both bed levels, preserve voice gain and ducking ratio
// Some webviews allow a native media element before they resume Web Audio.
// Only one of the two can play. Hand back at the same beat when unlocked.
const nativeBed = new Audio()
nativeBed.loop = true
nativeBed.preload = 'none'
nativeBed.playsInline = true
function shouldUseNative() {
    return musicOn && !document.hidden && ac?.state !== 'running'
}
function tryNative() {
    if (!homeReady || !shouldUseNative() || !nativeBed.paused) return
    if (!nativeBed.src) nativeBed.src = data.music
    nativeBed.play()?.catch(refresh)
}
nativeBed.onplaying = () => { if (!shouldUseNative()) nativeBed.pause(); refresh() }
function mix() {
    if (!ac) return
    const now = ac.currentTime
    bed.gain.cancelScheduledValues(now)
    bed.gain.setTargetAtTime(musicOn ? musicGain * (clip ? .135 : .53) : 0, now, !musicOn ? .015 : clip ? .045 : .22)
}
function refresh() {
    if (!shouldUseNative() && !nativeBed.paused) {
        if (ac?.state === 'running' && nativeBed.currentTime > 0) step = Math.round(nativeBed.currentTime / tick) % 128
        nativeBed.pause()
    }
    const waiting = musicOn && ac?.state !== 'running' && nativeBed.paused
    musicButton.setAttribute('aria-pressed', String(musicOn))
    voiceButton.setAttribute('aria-pressed', String(voiceOn))
    musicButton.classList.toggle('waiting', waiting)
    musicButton.title = waiting ? '播放音乐' : musicOn ? '关闭音乐与提示音' : '开启音乐与提示音'
    musicButton.setAttribute('aria-label', waiting ? '播放音乐' : '音乐')
    voiceButton.title = voiceOn ? '关闭人声' : canNarrate() ? '开启人声，重播当前事件' : '揭晓后自动播报'
    voiceButton.classList.toggle('speaking', !!clip)
    if (!ac) return
    if (ac.state === 'running' && musicOn && !document.hidden) {
        if (!timer) { nextTime = ac.currentTime + .03; schedule(); timer = setInterval(schedule, 60) }
    } else if (timer) { clearInterval(timer); timer = null }
}
function audioOn() {
    if (document.hidden) return
    try {
        if (!ac) {
            ac = new (window.AudioContext || window.webkitAudioContext)()
            bus = ac.createDynamicsCompressor(); bus.threshold.value = -5; bus.ratio.value = 5; bus.connect(ac.destination)
            bed = ac.createGain(); bed.gain.value = 0; bed.connect(bus)
            noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
            const raw = noise.getChannelData(0)
            for (let j = 0; j < raw.length; j++)raw[j] = Math.random() * 2 - 1
            analyser = ac.createAnalyser(); analyser.fftSize = 1024; analyser.connect(bus); wave = new Float32Array(1024)
            ac.onstatechange = refresh
            mix()
        }
        if (ac.state !== 'running') {
            ac.resume().then(refresh).catch(tryNative)
            if (!navigator.userActivation?.isActive) tryNative()
        }
        refresh()
    } catch { tryNative(); refresh() }
}
// Keep compressed MP3s for nearby tracks. Only decode requested narration.
const recordings = new Map()
function forgetRecording(track) {
    const rec = recordings.get(track)
    if (rec) { recordings.delete(track); rec.controller.abort() }
}
function retainRecordings(active) {
    for (const key of recordings.keys()) if (!active.has(key)) forgetRecording(key)
}
function recording(track, priority = 'low', retry = false) {
    if (recordings.has(track)) return recordings.get(track)
    const src = data.voices[track - 1], controller = new AbortController()
    const rec = { controller }
    recordings.set(track, rec)
    const timer = setTimeout(() => controller.abort(), 12000)
    rec.bytes = (async () => {
        if (src.startsWith('data:')) {
            return Uint8Array.from(atob(src.split(',')[1]), c => c.charCodeAt(0)).buffer
        }
        const response = await fetch(src, { signal: controller.signal, priority, cache: retry ? 'reload' : 'force-cache' })
        if (!response.ok || response.status === 204) throw new Error('Recording unavailable')
        const bytes = await response.arrayBuffer()
        if (!bytes.byteLength) throw new Error('Empty recording')
        return bytes
    })().catch(() => {
        if (recordings.get(track) === rec) recordings.delete(track)
        return null
    }).finally(() => clearTimeout(timer))
    return rec
}
async function decodeTrack(track, generation) {
    for (let attempt = 0; attempt < 2; attempt++) {
        const rec = recording(track, 'high', attempt > 0)
        const bytes = await rec.bytes
        if (generation !== turn || !voiceOn || document.hidden) return null
        if (!bytes) continue
        try {
            rec.buffer = rec.buffer || ac.decodeAudioData(bytes.slice(0))
            return await rec.buffer
        } catch {
            if (recordings.get(track) === rec) forgetRecording(track)
        }
    }
    return null
}
function stopVoice() {
    turn++; clearTimeout(voiceTimer)
    if (clip) {
        clip.onended = null
        voiceGain.gain.setTargetAtTime(0, ac.currentTime, .012)
        clip.stop(ac.currentTime + .065)
        clip = null
    }
    mix(); refresh()
}
function announce(delay) {
    stopVoice()
    if (!voiceOn || !index || !ac || !canNarrate()) return
    const generation = turn, track = index
    const pending = decodeTrack(track, generation)
    voiceTimer = setTimeout(async () => {
        const buffer = await pending
        if (generation !== turn || document.hidden || !voiceOn || !canNarrate()) return
        if (!buffer) { toast('人声载入失败'); return }
        clip = ac.createBufferSource(); clip.buffer = buffer
        voiceGain = ac.createGain(); voiceGain.gain.value = .96; clip.connect(voiceGain); voiceGain.connect(analyser)
        const source = mode === 'listen' ? '听盘点' : '挑战回放'
        const label = trackName(track)
        clip.onended = () => {
            if (turn !== generation) return
            clip = null; mix(); refresh()
            trackAnnual(source, '播报结束', label)
        }
        mix(); refresh(); clip.start(ac.currentTime + .065)
        if (ac.state === 'running') trackAnnual(source, '开始播报', label)
    }, delay)
}
musicButton.onclick = () => {
    if (musicOn && ac?.state !== 'running' && nativeBed.paused) { audioOn(); return }
    musicOn = !musicOn
    if (!musicOn) stopChime()
    if (musicOn) audioOn()
    mix(); refresh()
}
voiceButton.onclick = () => {
    voiceOn = !voiceOn
    if (!voiceOn) retainRecordings(new Set())
    if (voiceOn) { audioOn(); announce(50) }
    else stopVoice()
    refresh()
}
function unlock(e) {
    if (e.target?.closest?.('.audioButtons')) return
    if ((musicOn || voiceOn) && ac?.state !== 'running') audioOn()
}
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown', 'WeixinJSBridgeReady']) document.addEventListener(ev, unlock, { capture: true, passive: true })
document.addEventListener('visibilitychange', () => {
    if (document.hidden) { nativeBed.pause(); stopCelebration(); stopVoice(); if (ac) ac.suspend().catch(() => { }) }
    else { audioOn(); planAssets() }
})
window.addEventListener('pageshow', () => { if (!document.hidden) audioOn() })
window.addEventListener('load', () => { if (shouldUseNative()) audioOn() }, { once: true })
    ;
// Trace rays through a gently moving water surface. Each wave is sampled
// once along x and y, then added using the angle addition identity.
const water = $('#water'), wc = water.getContext('2d'), W = water.width, H = water.height
const pixels = wc.createImageData(W, H), lightField = new Float32Array(W * H), pad = 36
const waves = [[.036, .05, 10, .57], [-.079, .026, 5.2, .43], [.048, -.067, 6, -.32], [.092, .069, 2.65, -.55], [.037, .117, 2.4, .63], [-.021, .059, 7, -.5], [.158, -.06, 1.3, -.71]].map(([kx, ky, amp, speed], i) => {
    const len = 1.64 * Math.hypot(kx, ky), sx = new Float32Array(W + pad * 2), cx = sx.slice()
    for (let x = 0; x < sx.length; x++) { sx[x] = Math.sin(1.8 * x * kx); cx[x] = Math.cos(1.8 * x * kx) }
    return { sx, cx, ky, ax: amp * kx / len, ay: amp * ky / len * .57, speed, offset: i * 3.6 }
})
let waterTime = -200
function caustics(time) {
    lightField.fill(0)
    const coeff = new Float32Array(waves.length * 4)
    for (let y = -pad; y < H + pad; y++) {
        for (let j = 0; j < waves.length; j++) {
            const w = waves[j], a = w.ky * y * 3.34 + w.speed * time + w.offset, cy = Math.cos(a), sy = Math.sin(a)
            coeff[j * 4] = cy * w.ax; coeff[j * 4 + 1] = sy * w.ax; coeff[j * 4 + 2] = cy * w.ay; coeff[j * 4 + 3] = sy * w.ay
        }
        for (let x = 0; x < W + 2 * pad; x++) {
            let u = x - pad, v = y
            for (let j = 0; j < waves.length; j++) {
                const a = waves[j].sx[x], b = waves[j].cx[x], k = j * 4
                u += a * coeff[k] + b * coeff[k + 1]; v += a * coeff[k + 2] + b * coeff[k + 3]
            }
            if (u < 0 || v < 0 || u >= W - 1 || v >= H - 1) continue
            const ix = u | 0, iy = v | 0, n = iy * W + ix, dx = u - ix, dy = v - iy
            lightField[n] += (1 - dx) * (1 - dy); lightField[n + 1] += dx * (1 - dy)
            lightField[n + W] += (1 - dx) * dy; lightField[n + W + 1] += dx * dy
        }
    }
    const rgb = pixels.data
    for (let y = 1; y < H - 1; y++)for (let x = 3; x < W - 3; x++) {
        const n = y * W + x, k = n * 4
        const a = (lightField[n] * 3 + lightField[n + 1] + lightField[n - 1] + lightField[n - W] + lightField[n + W]) / 7
        const shine = Math.min(1, a * .24)
        rgb[k] = 88 + shine * 190 + lightField[n - 2] * 21
        rgb[k + 1] = 161 + shine * 130 + lightField[n + 2] * 11
        rgb[k + 2] = 247 + shine * 20
        rgb[k + 3] = 112 + Math.min(143, 38 * a)
    }
    wc.putImageData(pixels, 0, 0)
}
const ribbon = $('#ribbon').getContext('2d')
function traceRibbon(t) {
    ribbon.setTransform(9, 0, 0, 9, 0, 0)
    ribbon.clearRect(0, 0, 100, 37)
    for (let k = -5; k <= 5; k++) {
        ribbon.beginPath()
        for (let x = 0; x < 101; x++) {
            const a = x * .126 + t * .37, y = 17 + 3.7 * Math.sin(a) + 2.6 * Math.sin(x * .21 - t * .62) + k * .66 * Math.cos(a)
            ribbon.lineTo(x, y)
        }
        ribbon.strokeStyle = 'rgba(255,113,23,' + (.49 - Math.abs(k) * .05) + ')'
        ribbon.lineWidth = .135; ribbon.stroke()
    }
}
let angle = 0, velocity = 0, position = 0, destination = 0, pulse = 0, last = 0, gesture
const markers = [], stepAngle = .405
const wrap = i => ((i % data.stories.length) + data.stories.length) % data.stories.length
function dial() {
    ctx.lineCap = 'round'
    markers.length = 0
    const offset = index ? position : angle / 45
    for (let k = -30; k <= 30; k++) {
        const j = Math.floor(offset * 10) + k, a = (j * .1 - offset) * stepAngle
        if (Math.abs(a) > 1.17) continue
        const major = j % 10 === 0, selected = major && Math.abs(a) < .18
        const length = major ? 2.65 : j % 5 === 0 ? 1.42 : .84
        ctx.globalAlpha = Math.min(1, (1.17 - Math.abs(a)) * 5)
        ctx.lineWidth = major ? .52 : .2
        ctx.strokeStyle = selected ? '#fe6100' : '#154db7db'
        ctx.beginPath()
        ctx.moveTo(50 + 47 * Math.sin(a), 76 + 19.3 * Math.cos(a))
        ctx.lineTo(50 + (47 + length) * Math.sin(a), 76 + (19.3 + length) * Math.cos(a))
        ctx.stroke()
    }
    ctx.globalAlpha = 1
    if (!index) return
    ctx.fillStyle = '#ff6516'
    ctx.beginPath(); ctx.moveTo(48.8, 93.2); ctx.lineTo(51.2, 93.2); ctx.lineTo(50, 95.1); ctx.fill()
    for (let j = Math.floor(position) - 2; j <= Math.ceil(position) + 2; j++) {
        const z = j - position, a = z * stepAngle
        if (Math.abs(z) > 2.49) continue
        const x = 50 + 52 * Math.sin(a), y = 76 + 27.3 * Math.cos(a), id = wrap(j) + 1
        const weight = Math.max(0, 1 - Math.abs(z))
        ctx.globalAlpha = Math.min(1, (2.5 - Math.abs(z)) * 2)
        ctx.font = 'italic 900 ' + (4.75 + 1.15 * weight) + 'px Arial, sans-serif'
        ctx.textBaseline = 'middle'; ctx.textAlign = 'center'
        ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 14
        ctx.strokeStyle = '#fffdf4dd'; ctx.lineWidth = .64; ctx.lineJoin = 'round'
        ctx.strokeText(num(id), x, y)
        ctx.fillStyle = weight > .5 ? '#0035db' : '#203960'
        ctx.fillText(num(id), x, y); ctx.shadowBlur = 0
        markers.push({ id, x, y })
    }
    ctx.globalAlpha = 1
}
function soundWaves(t, dt) {
    const playing = clip && ac.state === 'running'
    let rms = 0
    if (playing) {
        analyser.getFloatTimeDomainData(wave)
        for (let v of wave) rms += v * v
        rms = Math.min(1, Math.sqrt(rms / wave.length) * 6)
    }
    const level = playing ? .36 + rms * .64 : 0
    pulse += (level - pulse) * (1 - Math.exp(-dt * (playing ? 13 : 3.6)))
    if (pulse < .012) return
    ctx.save()
    // Stay entirely above the pointer and the numbered scale.
    ctx.beginPath(); ctx.rect(-10, 36, 120, 55); ctx.clip()
    for (let j = 0; j < 3; j++) {
        const p = (t * .73 + j / 3) % 1
        ctx.beginPath(); ctx.ellipse(50, 74, 42 + p * 13, 12 + p * 11, 0, Math.PI, 2 * Math.PI)
        ctx.strokeStyle = 'rgba(' + (j === 1 ? '27,105,249,' : '255,108,20,') + Math.min(1, (1 - p) * pulse * 1.3) + ')'
        ctx.lineWidth = .21 + pulse * .34; ctx.stroke()
    }
    for (let k = -42; k <= 42; k++) {
        const a = k * .029, v = pulse * (1.7 + 4.7 * Math.abs(Math.cos(17 * a - t * 5) * Math.sin(t * 4 + 5 * a))) * Math.cos(a)
        ctx.globalAlpha = Math.min(1, 1.6 * pulse)
        ctx.lineWidth = .45
        ctx.strokeStyle = k % 5 === 0 ? '#fff9d9' : '#ff781f'
        ctx.beginPath(); ctx.moveTo(50 + 41 * Math.sin(a), 74 + 12.8 * Math.cos(a))
        ctx.lineTo(50 + (41 - v * .2) * Math.sin(a), 74 + 12.8 * Math.cos(a) - v); ctx.stroke()
    }
    ctx.restore()
}
function draw(now) {
    requestAnimationFrame(draw)
    if (document.hidden || now - last < 31) return
    const dt = Math.min(.08, (now - last) / 1000); last = now
    if (panel.open || mode === 'report') { if (!clip) pulse = 0; return }
    const quiet = reduce.matches, t = quiet ? 0 : now / 1000
    if (now - waterTime >= 58 && (!quiet || waterTime < 0)) {
        caustics(t); traceRibbon(t); waterTime = now
    }
    if (!gesture) {
        angle += quiet ? 0 : dt * (index ? 11 : 17)
        if (quiet) { position = destination; velocity = 0 }
        else {
            const diff = position - destination, rate = 14, v = velocity + rate * diff
            position = destination + (diff + v * dt) * Math.exp(-rate * dt)
            velocity = (velocity - rate * v * dt) * Math.exp(-rate * dt)
        }
    }
    spin.style.transform = 'rotate(' + (angle + position * stepAngle * 180 / Math.PI) + 'deg)'
    ctx.setTransform(9, 0, 0, 9, 90, 0); ctx.clearRect(-10, 0, 120, 110)
    soundWaves(t, dt); dial()
}
requestAnimationFrame(draw)
    ;
// Correct-answer feedback runs only at submission. It never participates in scoring.
const confetti = $('#confetti'), paper = confetti.getContext('2d')
let confettiFrame = 0, chime = null

function stopChime() {
    if (!chime) return
    chime.gain.setTargetAtTime(0, ac.currentTime, .009)
    chime = null
}
function playChime(wrong = false) {
    if (!musicOn || !ac || ac.state !== 'running') return false
    const output = ac.createGain(), start = ac.currentTime + .012
    chime = output; output.connect(bus)
    // Three rising glass tones in the backing track's D major palette.
    const notes = wrong ? [[65, 0, .133], [61, .116, .119]] : [[74, 0, .155], [81, .086, .124], [86, .188, .105]]
    for (const [key, offset, volume] of notes) {
        const t = start + offset
        for (const [ratio, amount, decay] of [[1, 1, .36], [2.01, .2, .19], [3.02, .055, .095]]) {
            const osc = ac.createOscillator(), env = ac.createGain()
            osc.frequency.value = pitch(key) * ratio
            env.gain.setValueAtTime(0, t)
            env.gain.linearRampToValueAtTime(volume * amount, t + .007)
            env.gain.exponentialRampToValueAtTime(.00002, t + decay)
            osc.connect(env); env.connect(output)
            if (key === notes[notes.length - 1][0] && ratio === 1) osc.onended = () => {
                output.disconnect()
                if (chime === output) chime = null
            }
            osc.start(t); osc.stop(t + decay + .01)
        }
    }
    return true
}
function clearConfetti() {
    cancelAnimationFrame(confettiFrame); confettiFrame = 0
    confetti.hidden = true
    paper.resetTransform(); paper.clearRect(0, 0, confetti.width, confetti.height)
}
function stopCelebration() {
    if (confettiFrame) clearConfetti()
    stopChime()
}
function celebrate() {
    stopCelebration()
    const playing = playChime()
    if (reduce.matches || !paper) return playing
    const width = app.clientWidth, height = app.clientHeight, scale = Math.min(2, devicePixelRatio || 1)
    confetti.width = Math.round(width * scale); confetti.height = Math.round(height * scale)
    confetti.hidden = false
    // Group the particles at each edge. Air drag slows them near the top of the arc.
    const palette = [['#033aea', '#55b2ff'], ['#1588fe', '#8cddff'], ['#ff6818', '#ffad49'], ['#ffad16', '#ffe48b'], ['#044cce', '#4896ff']]
    const random = (a, b) => a + Math.random() * (b - a)
    const pieces = []
    for (const side of [-1, 1]) {
        for (let i = 0; i < 60; i++) {
            const large = i % 6 === 0
            pieces.push({
                side, delay: random(0, .135), origin: random(.59, .66),
                reach: random(.08, .86), lift: random(.31, .57),
                drag: random(1.6, 2.55), phase: random(0, 6.28), spin: random(5, 14) * side,
                roll: random(8, 20), size: large ? random(8, 12) : random(4, 8),
                color: palette[i % palette.length], kind: i % 13 === 0 ? 'star' : large ? 'curl' : i % 4 === 1 ? 'dot' : 'strip'
            })
        }
    }
    const start = performance.now()
    function frame(now) {
        const age = (now - start) * .001
        if (age > 1.95 || document.hidden || reduce.matches) { clearConfetti(); return }
        paper.setTransform(scale, 0, 0, scale, 0, 0)
        paper.clearRect(0, 0, width, height)
        for (const p of pieces) {
            const t = age - p.delay
            if (t <= 0) continue
            const travel = 1 - Math.exp(-p.drag * t), phase = p.phase + p.spin * t
            const x = p.side * (.5 - p.reach * travel) + .5 + .025 * Math.sin(phase) * travel
            const y = p.origin - p.lift * (1 - Math.exp(-3.6 * t)) + .345 * t * t + .016 * Math.cos(phase) * travel
            const flip = Math.sin(p.phase + t * p.roll), size = p.size * width / 390
            // Keep the title, score, controls and central spindle easy to see.
            const middle = Math.max(0, 1 - Math.abs(x - .5) * 4)
            const fade = Math.min(1, t * 25, (1.94 - age) * 2.2, Math.max(0, (.84 - y) * 6))
            if (fade <= 0 || y < 0) continue
            paper.save()
            paper.translate(x * width, y * height)
            paper.globalAlpha = fade * (1 - .6 * middle) * (y < .24 ? .48 : .94)
            paper.rotate(phase)
            paper.scale(size, size * (.22 + .78 * Math.abs(flip)))
            paper.fillStyle = paper.strokeStyle = p.color[flip < 0 ? 1 : 0]
            paper.beginPath()
            if (p.kind === 'curl') {
                paper.lineWidth = .25
                paper.moveTo(-.98, .26)
                paper.bezierCurveTo(-.53, -.83, -.05, .67, .35, -.1)
                paper.quadraticCurveTo(.64, -.61, 1, -.38)
                paper.stroke()
            } else {
                if (p.kind === 'star') {
                    for (let n = 0; n < 8; n++) {
                        const r = n % 2 ? .18 : .87
                        paper.lineTo(Math.cos(n * Math.PI / 4) * r, Math.sin(n * Math.PI / 4) * r)
                    }
                } else if (p.kind === 'dot') paper.arc(0, 0, .37, 0, Math.PI * 2)
                else paper.rect(-.64, -.31, 1.28, .62)
                paper.fill()
            }
            paper.restore()
        }
        confettiFrame = requestAnimationFrame(frame)
    }
    confettiFrame = requestAnimationFrame(frame)
    return playing
}
function indicateError(picked) {
    stopCelebration()
    playChime(true)
    if (reduce.matches) return
    if (picked) {
        picked.classList.add('miss')
        picked.querySelector('i').innerHTML = icon('x')
    }
    // Optional, short tactile cue. Unsupported devices still use the visual feedback.
    try { navigator.vibrate?.(42) } catch { }
}
;
// One foreground headline per track, with quieter words along the perimeter.
function drawWordGlobe(g) {
    const r = 175
    g.save()
    g.translate(216, 386)
    const blue = '#073cda', navy = '#0b2762', orange = '#ee6315'
    const tau = Math.PI * 2
    function oval(x, y, w, h, fill, line, thickness = 1, rotation = 0, a = 0, b = tau) {
        g.beginPath(); g.ellipse(x, y, w, h, rotation, a, b)
        if (fill) { g.fillStyle = fill; g.fill() }
        if (line) { g.lineWidth = thickness; g.strokeStyle = line; g.stroke() }
    }
    function radial(x, y, r, stops) {
        const paint = g.createRadialGradient(x, y, 0, x, y, r)
        for (const [at, c] of stops) paint.addColorStop(at, c)
        return paint
    }
    g.save(); g.translate(0, 183); g.scale(1, .105)
    oval(0, 0, 149, 149, radial(0, 0, 149, [[0, '#2166ee61'], [.43, '#68b4ff40'], [1, '#18baff00']]))
    g.restore()
    // Two elliptical paths sit behind the text, like the grooves of a record.
    oval(0, 0, 212, 57, null, '#1b62ff88', .88, -.345)
    oval(0, 0, 218, 62, null, '#2c8aff42', .52, -.345)
    oval(0, 0, 201, 71, null, '#ff741ca1', .8, .365)
    oval(0, 0, r + 7, r + 7, null, '#3089ef36', .65)
    oval(0, 0, r, r, radial(-15, -21, 203, [[0, '#fffefa'], [.52, '#fffef6'], [.79, '#edf7ff'], [.96, '#b9dcff'], [1, '#8cb4ff']]))
    oval(0, 0, r, r, radial(0, 0, r, [[0, '#ffffff00'], [.79, '#ffffff00'], [.97, '#82caff4a'], [1, '#3584dc50']]), '#ffffff', 1.35)
    g.save()
    g.rotate(-.155)
    oval(0, 0, r - 2, r - 2, null, '#5499e190', .65)
    g.clip()
    // Pale graticule under the words, slightly tilted away from the viewer.
    for (const ratio of [.24, .50, .73, .91]) {
        oval(0, 0, (r - 1) * ratio, r - 1, null, '#276dca15', .52)
    }
    for (let j = -4; j <= 4; j++) {
        const y = 34 * j, rx = Math.sqrt(r * r - y * y)
        oval(0, y, rx, rx * .105, null, '#2366cf15', .54)
    }
    // Each band is laid out in arc length. Characters turn at the limb and
    // narrow progressively there. Colour contrast and type size stay high in front.
    const bands = [
        [-161, 9, [['海关'], ['家电出口'], ['压缩机']]],
        [-146, 11, [['洗衣机'], ['关税', 14, navy], ['反倾销', 13, blue], ['海外订单']]],
        [-127, 12, [['出口企业'], ['贸易摩擦', 23, navy, 1], ['智能电视'], ['调查']]],
        [-102, 13, [['经销商'], ['铜铝'], ['原材料涨价', 26, blue, 1], ['成本压力'], ['塑料']]],
        [-77, 12, [['彩电'], ['深交所', 13, navy], ['康佳退市', 23, orange, 1], ['品牌'], ['售后服务']]],
        [-51, 13, [['能耗'], ['一级水效'], ['家电新国标', 27, navy, 1], ['能效升级', 14, blue], ['健康']]],
        [-25, 12, [['回收'], ['消费补贴'], ['智能家居新政', 22, blue, 1], ['适老化', 14, orange], ['服务']]],
        [5, 14, [['冰箱'], ['以旧换新', 15, navy], ['家电国补换挡', 36, blue, 1], ['空调', 16, navy], ['六类家电']]],
        [36, 12, [['热浪'], ['制冷需求', 15, navy], ['欧洲高温', 24, orange, 1], ['移动空调', 14, blue], ['备货']]],
        [63, 13, [['研发'], ['海外建厂'], ['家电出海本地化', 26, navy, 1], ['自主品牌'], ['渠道']]],
        [89, 13, [['股权'], ['在华业务'], ['外资家电变阵', 23, blue, 1], ['品牌授权'], ['保修']]],
        [116, 12, [['家庭'], ['互联'], ['AI全屋协同', 27, blue, 1], ['智能体'], ['生态']]],
        [139, 12, [['智能家电'], ['场景联动', 15, orange], ['语音控制']]],
        [156, 10, [['家庭生活'], ['用户体验']]]
    ]
    const type = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
    for (const [y, base, terms] of bands) {
        const rx = Math.sqrt(r * r - y * y)
        const gap = base * .83
        const lengths = terms.map(([word, size = base]) => [...word].reduce((w, c) => w + (c === "I" ? .36 : c === "A" ? .8 : 1.025) * size, 0))
        const full = lengths.reduce((m, n) => m + n, 0) + gap * (terms.length - 1)
        const stretch = Math.min(1.25, 2.76 * rx / full)
        let u = -full / 2
        for (let i = 0; i < terms.length; i++) {
            const [word, size = base, hue = i % 2 ? '#33619c' : '#4878b8', lead = false] = terms[i]

            g.font = (lead ? 900 : size > base ? 700 : 600) + ' ' + size + 'px ' + type
            for (const char of word.match(/AI|./gu)) {
                const step = (char === 'AI' ? 1.16 : 1.025) * size
                const theta = (u + step / 2) * stretch / rx
                const z = Math.cos(theta), sin = Math.sin(theta)
                const x = rx * sin, offset = -.109 * y - 18
                const v = y + offset * (1 - z)
                g.save(); g.translate(x, v)
                const depth = 1 - .16 * (1 - z)
                g.transform(stretch * z, stretch * offset * sin / rx, -y * sin / rx * .5, depth, 0, 0)
                if (char === 'AI') g.transform(1, 0, -.21, 1, 0, 0)
                const m = g.measureText(char)
                const baseline = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
                const accent = hue === orange || hue === blue || hue === navy
                g.globalAlpha = lead ? 1 : (accent ? .91 : .78) * (.22 + .78 * z) * (1 - .22 * Math.abs(y) / r)
                g.fillStyle = hue
                if (lead) { g.strokeStyle = hue; g.lineWidth = size * .013; g.strokeText(char, -m.width / 2, baseline) }
                g.fillText(char, -m.width / 2, baseline)
                g.restore()
                u += step
            }
            u += gap
        }
    }
    g.restore()
    // Fine rim, tick marks and a few bright points of reflected light.
    for (let i = 0; i < 144; i++) {
        const a = tau * i / 144
        if (Math.abs(Math.cos(a)) < .24) continue
        const major = i % 6 === 0
        g.beginPath()
        g.moveTo(180 * Math.cos(a), 180 * Math.sin(a))
        g.lineTo((major ? 185 : 182.5) * Math.cos(a), (major ? 185 : 182.5) * Math.sin(a))
        g.strokeStyle = major ? '#2867dbad' : '#1268db65'; g.lineWidth = major ? 1 : .52; g.stroke()
    }
    for (const [x, y, size, c] of [[-188, -25, 4, orange], [192, -88, 3, blue], [-139, 127, 3, blue], [168, 72, 5, orange]]) {
        oval(x, y, size + 2, size + 2, '#ffffffce')
        oval(x, y, size, size, c)
    }
    for (const [x, y, scale] of [[-127, -115, 1], [116, 128, .88], [75, -156, .58]]) {
        g.save(); g.translate(x, y); g.scale(scale, scale)
        oval(0, 0, 19, 19, radial(0, 0, 19, [[0, '#ffffff'], [1, '#ffffff00']]))
        g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-13, 0)
        for (let j = 0; j < 4; j++) { g.quadraticCurveTo(0, 0, 0, -13); g.rotate(Math.PI / 2) }
        g.fill(); g.restore()
    }
    g.restore()
}
;
// Personal results are rendered on the device. Only the static homepage URL is in the QR.
function loadPosterImage(src) {
    return new Promise((ok, fail) => { const im = new Image(); im.onload = () => ok(im); im.onerror = fail; im.src = src })
}
let listenArt
async function posterImage(listening = false) {
    if (listening && listenArt) return listenArt
    const [logo, qr] = await Promise.all([data.logo, data.qr].map(loadPosterImage))
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1920
    const g = c.getContext('2d'); g.scale(2.5, 2.5)
    const blue = '#043adf', ink = '#081939', fire = '#ff7210'
    function text(t, x, y, size, fill = ink, weight = 700, cap = 378, face = '"PingFang SC","Microsoft YaHei",sans-serif') {
        g.fillStyle = fill; g.font = weight + ' ' + size + 'px ' + face
        g.fillText(t, x, y, cap)
    }
    function digit(s, x, y, size) {
        g.save(); g.translate(x, y); g.transform(1, 0, -.19, 1, 0, 0)
        text(s, 0, 0, size, blue, 900, 377, 'Arial,sans-serif')
        g.strokeStyle = blue; g.lineWidth = size * .03; g.strokeText(s, 0, 0); g.restore()
    }
    const bg = g.createLinearGradient(26, 0, 362, 768)
        ;['#fff6e9', '#fae5d5', '#fffdf6', '#fff0e5'].forEach((v, i) => bg.addColorStop(i / 3, v))
    g.fillStyle = bg; g.fillRect(0, 0, 432, 768)
    g.save()
    g.filter = 'blur(20px)'; g.translate(-40, -60); g.rotate(-.65)
    for (const p of [25, 96, 122, 230, 318]) { g.fillStyle = p === 122 ? '#fffdfbd4' : '#6f431115'; g.fillRect(p, 0, p === 122 ? 95 : 16, 1050) }
    g.restore()
    g.save(); g.filter = 'blur(13px)'; g.fillStyle = '#774c2617'
    for (let j = 0; j < 9; j++) {
        g.beginPath(); g.ellipse(430 - j * 12 + (j % 2 ? 18 : -13), j * 19, 37, 9, j % 2 ? -.35 : 1.08, 0, 2 * Math.PI); g.fill()
    }
    g.restore()
    g.globalAlpha = .055; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, 432, 768); g.globalAlpha = 1
    g.drawImage(logo, 254, 26, 151, 22.65)
    if (listening) {
        digit('2026', 21, 126, 93)
        text('家电行业十大事件', 25, 181, 46, ink, 900)
        drawWordGlobe(g)
    } else {
        const cover = await loadPosterImage(data.sleeve)
        digit('2026', 21, 144, 102)
        text('家电行业十大事件', 25, 204, 46, ink, 900)
        for (let j = -5; j <= 5; j++) {
            g.beginPath()
            for (let x = -1; x <= 435; x++)g.lineTo(x, 352 + 16 * Math.sin(x * .044) + j * 3.5 * Math.cos(.025 * x) + 7 * Math.sin(x * .051))
            g.strokeStyle = '#ff762a77'; g.lineWidth = .65; g.stroke()
        }
        g.save(); g.translate(216, 459); g.scale(1, .24)
        const shade = g.createRadialGradient(0, 0, 5, 0, 0, 206)
        shade.addColorStop(0, '#4280e485'); shade.addColorStop(.65, '#5bb8ff42'); shade.addColorStop(1, '#63cdff00')
        g.fillStyle = shade; g.fillRect(-214, -220, 428, 440)
        g.restore()
        g.save(); g.shadowColor = '#17294233'; g.shadowBlur = 25; g.shadowOffsetY = 14
        g.drawImage(cover, 21, 231.75, 390, 253.5); g.restore()
        text(total + ' 道知识题，我答对了', 28, 532, 23, ink, 750, 239)
        digit(String(points()), 274, 539, 60); text('道', 329, 532, 23)
        text('经营选择　' + shortDecision(), 29, 572, 16, blue, 700, 375)
    }
    g.fillStyle = '#1b4bca55'; g.fillRect(28, 592, 376, .8)
    // Echo the H5 audio mark without repeating any individual question.
    g.fillStyle = fire
        ;[9, 17, 26, 13, 21, 8].forEach((h, i) => g.fillRect(30 + 6 * i, 637 - h / 2, 3, h))
    text(listening ? '扫码收听年度盘点' : '扫码来挑战', 27, 691, listening ? 26 : 32, ink, 850, 219)
    text('长按识别二维码   →', 29, 726, 16.5, blue)
    g.imageSmoothingEnabled = false; g.drawImage(qr, 264, 604, 144, 144)
    const imageUrl = c.toDataURL('image/jpeg', .90)
    if (listening) listenArt = imageUrl
    return imageUrl
}
// Keep Baidu interaction counts separate from automatic page views.
function trackAnnual(category, action, label) {
    try {
        if (window._hmt && typeof window._hmt.push === 'function') {
            window._hmt.push(['_trackEvent', category, action, label])
        }
    } catch { /* Analytics must never interrupt the player. */ }
}
function trackName(id) {
    return num(id) + ' ' + stories[id - 1].title
}
// Record one tagged page opening, not a confirmed send or a unique person.
// QR images are identical and untagged. Never infer their origin or log raw query strings.
function trackEntry() {
    const channels = new Map([
        ['official', '官方首发链接'],
        ['wechat', '微信好友及群聊'],
        ['timeline', '微信朋友圈'],
        ['challenge', '个人挑战链接'],
        ['review', '年度盘点链接'],
        ['article', '公众号文章']
    ])
    const code = new URLSearchParams(location.search).get('src')
    trackAnnual('传播来源', '打开页面', channels.get(code) || '未标记来源')
}
const shareGuide = $('#shareGuide')
shareGuide.onclick = () => shareGuide.close()
panel.addEventListener('close', () => {
    if (shareGuide.open) shareGuide.close()
})
function posterControls(inWechat, desktop) {
    if (inWechat) return '<div class="saveRow"><button type="button" class="primary" id="shareLink">' + icon('share') + '分享给好友</button></div>'
    if (desktop)
        return '<div class="saveRow"><a class="primary" id="download">下载 JPG 海报</a></div>'
    return ''
}
async function showPoster(event) {
    const btn = event.currentTarget, listening = mode === 'listen'
    const title = listening ? '家电年度盘点' : '我的年度唱片'
    const inWechat = /MicroMessenger/i.test(navigator.userAgent)
    const category = listening ? '盘点海报' : '挑战海报'
    const desktop = !inWechat && matchMedia('(pointer:fine)').matches && !navigator.maxTouchPoints
    const controls = posterControls(inWechat, desktop)
    const caption = desktop ? '下载海报，分享给好友' : '长按海报，保存或转发'
    const gesture = '<svg class="pressHand" viewBox="0 0 32 32" aria-hidden="true">' +
        '<circle cx="11" cy="9" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
        '<path d="M9 19V9a2 2 0 014 0v7-2a2 2 0 014 0v2a2 2 0 014 0v2a2 2 0 014 0v4q0 4-3 7H12L4 20q-1-3 2-3Z" fill="#fff9f1" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
    const alt = listening ? '家电年度事件球形词云与收听二维码' : '年度唱片成绩及盘点二维码'
    const original = btn.innerHTML
    btn.disabled = true; btn.textContent = '正在生成海报…'
    try {
        const url = await posterImage(listening)
        if (!btn.isConnected || btn.closest('dialog:not([open])') || mode !== (listening ? 'listen' : 'report')) return
        show(title, '<h2 id="caption">' + gesture + caption + '</h2><img id="poster" alt="' + alt + '">' + controls, 'poster')
        const poster = $('#poster')
        poster.onload = () => {
            if (panel.open && poster.isConnected) trackAnnual('分享', '生成海报', category)
        }
        poster.src = url
        const download = $('#download')
        if (download) {
            download.href = url
            download.download = (listening ? '奥维云网-2026家电年度盘点' : '奥维云网-2026年度唱片') + '.jpg'
        }
        if (inWechat) {
            $('#shareLink').onclick = () => {
                if (shareGuide.open) return
                shareGuide.showModal()
                trackAnnual('分享', '打开分享引导', category)
            }
        }
    } catch { if (!panel.open) toast('海报生成失败，请重试') }
    finally { btn.disabled = false; btn.innerHTML = original }
}
;
async function configureWechatShare(endpoint, timelineTitle) {
    const check = location.hash === '#wxcheck', inWechat = /MicroMessenger/i.test(navigator.userAgent)
    if (!endpoint || (!check && !inWechat)) return
    const rows = {}
    const status = (id, text, kind = 'wait') => {
        if (!rows[id]) return
        rows[id].textContent = text
        rows[id].style.color = ({ ok: '#007154', fail: '#aa3400', wait: '#395379' })[kind]
    }
    const fail = (id, text) => status(id, text, 'fail')
    const ok = (id, text = '已就绪') => status(id, text, 'ok')
    if (check) {
        const box = document.createElement('section')
        box.setAttribute('aria-label', '微信分享检查')
        box.style.cssText = 'position:fixed;z-index:200;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(92vw,400px);max-height:88dvh;overflow:auto;box-sizing:border-box;padding:18px;background:#fffaf3;color:#081c3c;box-shadow:0 8px 50px #072d6c33;border:1px solid #d1dfff;border-radius:18px;font:14px/1.55 sans-serif'
        box.innerHTML = '<button type="button" style="float:right;color:#003fea;padding:2px 8px;font-size:14px">收起</button><strong style="font-size:18px">微信分享检查</strong><div style="margin:12px 0" aria-live="polite"></div><small style="display:block;line-height:1.55">就绪表示分享信息已设置。请用右上角菜单发给好友，核对实际收到的标题、简介和图片。</small>'
        for (const [id, label] of Object.entries({ cover: '封面', sign: '页面签名', sdk: '微信组件', config: '微信验证', friend: '发送给朋友', timeline: '朋友圈' })) {
            const line = document.createElement('div'), value = document.createElement('span')
            line.style.cssText = 'display:grid;grid-template-columns:6.3em 1fr;gap:5px;padding:7px 0;border-bottom:1px solid #d4dfef'
            rows[id] = value
            line.append(label, value)
            box.querySelector('div').append(line)
            status(id, '等待中')
        }
        box.querySelector('button').onclick = () => box.remove()
        document.body.append(box)
    }
    const block = (ids, message) => ids.forEach(id => status(id, message))
    const after = ['config', 'friend', 'timeline']
    if (location.protocol !== 'https:') {
        block(['cover', 'sign', 'sdk', ...after], '请用 HTTPS 测试网址打开')
        return
    }
    const link = document.querySelector('link[rel="canonical"]').href
    const imgUrl = new URL(document.querySelector('meta[property="og:image"]').content, location.href).href
    const url = new URL(endpoint, location.href)
    if ([url, new URL(link), new URL(imgUrl)].some(u => u.origin !== location.origin)) {
        block(['cover', 'sign', 'sdk', ...after], '请核对正式网址')
        return
    }
    if (check) {
        const image = new Image()
        const timer = setTimeout(() => fail('cover', '加载超时'), 8000)
        image.onload = () => {
            clearTimeout(timer)
            if (image.naturalWidth === image.naturalHeight) ok('cover', '已加载 ' + image.naturalWidth + ' × ' + image.naturalHeight)
            else fail('cover', '请用方形封面')
        }
        image.onerror = () => { clearTimeout(timer); fail('cover', '请检查图片地址') }
        image.src = imgUrl
    }
    if (!inWechat) {
        block(['sign', 'sdk', ...after], '请在微信里打开')
        return
    }
    const pageURL = location.href.split('#')[0]
    const title = document.querySelector('meta[property="og:title"]').content
    const desc = document.querySelector('meta[property="og:description"]').content
    async function signature() {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 15500)
        try {
            const res = await fetch(url, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit',
                body: JSON.stringify({ url: pageURL }), signal: controller.signal, cache: 'no-store', redirect: 'error'
            })
            if (!res.ok) {
                fail('sign', ({ 404: '未找到接口', 403: '网址未授权', 405: '请检查接口转发', 429: '请稍后重试', 503: '请检查公众号配置和出口 IP' })[res.status] || '服务暂不可用')
                return null
            }
            const { appId, nonceStr, timestamp, signature } = await res.json()
            if (!appId || typeof nonceStr !== 'string' || !nonceStr || !Number.isSafeInteger(+timestamp) || +timestamp <= 0 ||
                !/^[0-9a-f]{40}$/i.test(signature)) throw Error()
            ok('sign', '已取得')
            return { appId, nonceStr, timestamp: +timestamp, signature }
        } catch { fail('sign', '请检查接口地址和响应'); return null }
        finally { clearTimeout(timer) }
    }
    function sdk() {
        if (window.wx?.config) return Promise.resolve(window.wx)
        return new Promise(resolve => {
            const script = document.createElement('script')
            const timer = setTimeout(() => finish(null), 10000)
            function finish(wx) {
                clearTimeout(timer)
                script.onload = script.onerror = null
                resolve(wx?.config ? wx : null)
            }
            script.src = 'https://res.wx.qq.com/open/js/jweixin-1.6.0.js'
            script.referrerPolicy = 'no-referrer'
            script.async = true
            script.onload = () => finish(window.wx)
            script.onerror = () => finish(null)
            document.head.appendChild(script)
        })
    }
    const [signed, wx] = await Promise.all([signature(), sdk().then(wx => {
        if (wx) ok('sdk', '已加载')
        else fail('sdk', '组件加载失败')
        return wx
    })])
    if (!signed || !wx) { block(after, '尚未验证'); return }
    let rejected = false, ready = false
    const timeout = setTimeout(() => {
        fail('config', '响应超时，请重新打开')
        block(['friend', 'timeline'], '尚未验证')
    }, 10000)
    const error = err => {
        rejected = true
        clearTimeout(timeout)
        const msg = String(err?.errMsg || '')
        fail('config', /invalid url domain/i.test(msg) ? '请检查 JS 接口安全域名' : /invalid signature/i.test(msg) ? '请核对签名网址和服务器时间' : '请核对公众号权限及域名')
        block(['friend', 'timeline'], '验证未通过')
    }
    function channel(id, method, content) {
        let settled = false
        function result(success) {
            if (rejected) return
            settled = true
            if (success) ok(id)
            else fail(id, '请检查分享权限和客户端')
        }
        if (typeof wx[method] !== 'function') { result(false); return }
        try {
            wx[method]({ ...content, link, imgUrl, success: () => result(true), fail: () => result(false) })
            if (check) setTimeout(() => { if (!settled && !rejected) status(id, '微信未回执，请实测') }, 6000)
        } catch { result(false) }
    }
    try {
        wx.error(error)
        wx.ready(() => {
            if (ready || rejected) return
            ready = true
            clearTimeout(timeout)
            ok('config', '已通过')
            channel('friend', 'updateAppMessageShareData', { title, desc })
            channel('timeline', 'updateTimelineShareData', { title: timelineTitle || title })
        })
        wx.config({ debug: false, ...signed, jsApiList: ['updateAppMessageShareData', 'updateTimelineShareData'] })
    } catch { error() }
}
;
const { stories, questions } = data, N = stories.length, nav = $('#controls'), result = $('#result')
const isTest = i => Number.isInteger(questions[i].answer)
const total = questions.filter((_, i) => isTest(i)).length
let reportSide = 0
let mode = 'home', selected = -1, answers = Array(N).fill(null), fromReport = false, readyTimer
const storageKey = 'avc-annual-2026-industry-juos-' + N
try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey))
    if (Array.isArray(saved) && saved.length === N && saved.every(n => [null, 0, 1].includes(n))) answers = saved
} catch { }
function persist() { try { sessionStorage.setItem(storageKey, JSON.stringify(answers)) } catch { } }
const done = () => answers.filter(x => x !== null).length
const points = () => answers.filter((x, i) => isTest(i) && questions[i].answer === x).length
const isPrompt = () => mode === 'quiz' && answers[index - 1] === null
function canNarrate() { return mode === 'listen' || (mode === 'quiz' && !isPrompt()) }
const stateText = i => answers[i] === null ? '待作答' : isTest(i) ? answers[i] === questions[i].answer ? '答对' : '答错' : '已选择'
const decisions = () => questions.flatMap((q, i) => isTest(i) ? [] : [q.short[answers[i]]])
const shortDecision = () => decisions().join(' · ')
$('.brand').src = data.logo
const primary = (id, text) => '<button class="primary" id="' + id + '">' + text + '</button>'
const minor = (id, text) => '<button class="minor" id="' + id + '">' + text + '</button>'
function actionRow(id, label) {
    const entry = mode === 'quiz' ? 'tracksBtn' : 'list'
    const text = mode === 'quiz' ? '曲目' : '事件目录'
    return '<div class="actionRow"><button class="catalog" id="' + entry + '">' + icon('list') + text + '</button>' + primary(id, label) + '</div>'
}

// Anchor the quiz stage to a fixed copy area and fixed controls. Text never drives the dial.
function fitStage() {
    if (mode === 'report') return
    const box = app.getBoundingClientRect(), unit = box.width / 100
    const top = head.offsetTop + head.offsetHeight + 1 * unit
    const bottom = (index ? nav : $('#intro')).offsetTop - (index ? 2 : 3) * unit
    const compact = box.height / box.width < 1.86
    const upper = mode === 'quiz' ? (compact ? 52 : 55) : index ? 62 : 59, lower = mode === 'quiz' ? (compact ? 36 : 39) : index ? 39 : 37
    const fit = Math.max(.36, Math.min(1, (bottom - top) / ((upper + lower) * unit)))
    const axis = top + (bottom - top) / 2 + (upper - lower) * unit * fit / 2
    stage.style.setProperty('--axis', axis + 'px')
    stage.style.setProperty('--fit', fit)
}
const observer = new ResizeObserver(fitStage)
for (const el of [app, head, nav, $('#intro')]) observer.observe(el)
function switchMode(next) {
    mode = next
    app.className = next
    result.hidden = mode !== 'report'
    $('#player').hidden = !result.hidden
    if (result.hidden) result.replaceChildren()
}
function displayHead(tag, title, lead, large = false) {
    const max = large ? 12.2 : 8.75
    const size = Math.min(max, 86 / [...title.replace(/<[^>]*>/g, '')].reduce((s, c) => s + (/[\x00-\x7F]/.test(c) ? .60 : 1), 0))
    head.style.setProperty('--size', size + 'cqw')
    head.innerHTML = (tag ? '<time>' + tag + '</time>' : '') + '<h1>' + title + '</h1><p>' + lead + '</p>'
}
function art() {
    const pair = isPrompt() && index === 1
    figure.dataset.i = pair ? 'pair' : index
    const img = $('#art')
    figure.classList.toggle('sideB', index >= 6)
    const src = pair ? data.pair : data.scenes[index]
    img.style.backgroundImage = 'url("' + src + '")'
    img.style.backgroundPosition = 'center'
    img.style.backgroundSize = '100% 100%'
    planAssets()
    $('#detailFx').innerHTML = (pair ? [['star', 73, 18]] : effects[index]).map(([c, x, y], j) => '<i class="' + c + '" style="left:' + x + '%;top:' + y + '%;animation-delay:-' + (j * .78) + 's"></i>').join('')
    if (!index) {
        stage.setAttribute('aria-hidden', 'true')
        for (const attr of ['role', 'tabindex', 'aria-label']) stage.removeAttribute(attr)
        return
    }
    stage.removeAttribute('aria-hidden')
    stage.setAttribute('role', 'button')
    stage.tabIndex = 0
    stage.setAttribute('aria-label', isPrompt() ? '第 ' + index + ' 首，左右拨动切换，点击查看曲目' : '事件 ' + num(index) + '，' + stories[index - 1].title + '。左右拨动切换，点击查看详情')
}
function render(revisit = false) {
    app.classList.toggle('asking', isPrompt())
    if (mode === 'home') {
        head.innerHTML = '<div class="big">2026</div><h1>家电行业十大事件</h1><p>年度唱片 · 听见这一年</p>'
        $('#start span').textContent = done() === N ? '查看我的年度唱片' : done() ? '继续唱片挑战 · ' + done() + '/' + N : '开始唱片挑战'
        nav.replaceChildren()
    } else if (mode === 'listen') {
        const s = stories[index - 1]
        displayHead('', s.title.replace(s.accent, '<strong>' + s.accent + '</strong>'), s.intro, true)
        nav.innerHTML = actionRow('more', '查看详情') + minor('listenPoster', icon('share') + '分享年度盘点')
        $('#listenPoster').onclick = showPoster
        $('#list').onclick = directory
        $('#more').onclick = details
    } else renderQuestion(revisit)
    fitStage(); art(); refresh()
}
function renderQuestion(revisit) {
    const i = index - 1, q = questions[i], s = stories[i], exam = isTest(i)
    if (isPrompt()) {
        displayHead(q.tag + '　/　' + (exam ? '知识题' : '情境选择 · 不计对错'), q.title, q.lead)
        const choices = q.choices.map(([name, sub], j) => '<button class="choice" data-option="' + j + '" aria-pressed="false"><b>' + ('AB'[j]) + '</b><span>' + name + '<small>' + sub + '</small></span><i>' + icon('tick') + '</i></button>').join('')
        nav.innerHTML = '<div class="response choices">' + choices + '</div>' + actionRow('submit', icon('play') + (exam ? '揭晓答案' : '听事件回放')) + minor('skip', '暂时跳过' + icon('arrow'))
        $('#submit').disabled = true
        for (const button of nav.querySelectorAll('.choice')) {
            button.onclick = () => {
                selected = +button.dataset.option
                for (const b of nav.querySelectorAll('.choice')) b.setAttribute('aria-pressed', String(b === button))
                $('#submit').disabled = false
            }
        }
        $('#submit').onclick = submitAnswer
        $('#skip').onclick = () => index === N ? directory() : tune(index + 1)
    } else {
        const a = answers[i], correct = a === q.answer
        const tag = exam ? (correct ? '答对了' : '答错了') + '　/　' + s.title : s.date + '　/　事件回放'
        const reviewed = exam ? '已作答 · ' + (correct ? '答对' : '答错') + '　/　' + q.tag : '已作答　/　' + s.date
        displayHead(revisit ? reviewed : tag, exam ? q.reveal : s.title, exam ? q.why : s.intro)
        let summary
        if (exam) {
            summary = '<div class="answerTitle">' + icon('bars') + q.label + '<b>你选了 ' + ('AB'[a]) + '</b></div>' + q.choices.map(([name], j) => {
                const right = q.answer === j
                const title = q.prices ? name.split(' · ')[0] : name
                const hint = q.prices ? (j ? '无补贴' : '减 600 元') : ''
                const value = q.prices ? q.prices[j] : right ? '正确答案' : '错误答案'
                return '<div class="answerRow ' + (right ? 'correct' : 'incorrect') + '"><i role="img" aria-label="' + (right ? '正确' : '错误') + '">' + icon(right ? 'tick' : 'x') + '</i><b>' + ('AB'[j]) + '　' + title + '</b><span>' + hint + '</span><strong>' + value + '</strong></div>'
            }).join('')
        } else {
            summary = '<div class="answerTitle">' + icon('bars') + '你的选择<b>' + q.choices[a][0] + '</b></div><p>' + q.feedback[a] + '</p>'
        }
        nav.innerHTML = '<div class="response feedback">' + summary + '</div>' + actionRow('next', nextText()) + minor('more', '查看事件详情' + icon('arrow'))
        $('#next').onclick = advance; $('#more').onclick = details
    }
    $('#tracksBtn').onclick = directory
}
function nextText() {
    if (fromReport) return '返回个人报告'
    if (done() === N) return '生成我的年度唱片'
    if (index === N) return '查看待答曲目'
    return '下一首'
}
function advance() {
    panel.close()
    if (fromReport || done() === N) { if (fromReport) reportSide = index > 5 ? 1 : 0; report(!fromReport); return }
    if (index === N) { directory(); return }
    tune(index + 1)
}
let revealTimer
function submitAnswer() {
    // A submitted track is immutable, regardless of the route used to revisit it.
    if (!isPrompt() || !Number.isInteger(selected) || !questions[index - 1].choices[selected]) return
    const i = index - 1, exam = isTest(i), correct = exam && selected === questions[i].answer
    const picked = nav.querySelector('[aria-pressed="true"]')
    answers[i] = selected
    selected = -1
    persist()
    trackAnnual('唱片挑战', exam ? (correct ? '答对' : '答错') : '完成情境选择', trackName(index))
    if (!exam) {
        const choice = answers[i]
        trackAnnual('情境选择', trackName(index), 'AB'[choice] + ' ' + questions[i].choices[choice][0])
    }
    if (done() === N) {
        trackAnnual('唱片挑战', '完成挑战', '全部曲目')
        trackAnnual('唱片挑战', '成绩分布', '答对' + points() + '道')
    }
    if (exam && !correct) {
        indicateError(picked)
        if (!reduce.matches) {
            nav.querySelectorAll('button').forEach(b => b.disabled = true)
            revealTimer = setTimeout(() => reveal(false), 315)
            return
        }
    }
    reveal(correct)
}
function reveal(correct) {
    render()
    const playingChime = correct && celebrate()
    announce(playingChime ? 510 : 210)
    animate(head, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], 350)
    animate($('.response'), [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 410)
    if (index === 1) animate(figure, [{ opacity: 0 }, { opacity: 1 }], 420)
}
function tune(i) {
    clearTimeout(revealTimer)
    stopCelebration()
    const first = !index, previous = index
    panel.close()
    index = wrap(i - 1) + 1
    const distance = first ? 0 : wrap(index - previous + Math.floor(N / 2)) - Math.floor(N / 2)
    if (first) { destination = index - 1; position = destination - (reduce.matches ? 0 : 1.5) }
    else destination += distance
    selected = -1
    if (reduce.matches) { position = destination; velocity = 0 }
    audioOn(); announce(first ? 480 : 310)
    render(true)
    if (mode === 'listen' && (first || previous !== index)) trackAnnual('听盘点', '进入事件', trackName(index))
    animate(head, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 380)
    animate(figure, [{ opacity: 0, transform: 'translateX(' + (distance < 0 ? -22 : 22) + '%) scale(.95)' }, { opacity: 1, transform: 'none' }], first ? 590 : 410)
    if (first) animate(nav, [{ opacity: 0 }, { opacity: 1 }], 390)
}
function enter(next = 'listen', i = 1, review = false) {
    fromReport = review
    switchMode(next)
    tune(i)
}
function goHome() {
    gesture = null; figure.style.transform = ''
    clearTimeout(revealTimer)
    stopCelebration()
    clearTimeout(readyTimer)
    panel.close(); stopVoice(); index = 0; position = destination = velocity = pulse = 0; fromReport = false
    switchMode('home'); render()
    animate(figure, [{ opacity: 0 }, { opacity: 1 }], 480)
}
function show(tag, html, kind = 'info') {
    stopCelebration()
    panel.dataset.kind = kind
    const label = $('#tag')
    if (kind === 'info') {
        const title = document.createElement('h2')
        title.id = 'caption'
        title.textContent = tag
        label.replaceChildren(title)
    } else label.textContent = tag
    content.innerHTML = '<div class="mini"></div>' + html
    if (!panel.open) panel.showModal()
    $('.sheet').scrollLeft = 0
    content.scrollTop = 0
    animate($('.sheet'), [{ transform: 'translateY(100%)' }, { transform: 'none' }], 340)
}
function directory() {
    const quiz = mode === 'quiz', pending = answers.indexOf(null)
    show(quiz ? '唱片挑战　/　已完成 ' + done() + ' / ' + N + ' 首' : '2026　/　年度唱片',
        '<h2 id="caption">' + (quiz ? '我的挑战曲目' : '事件目录') + '</h2><div id="tracks">' + stories.map(({ title, date }, k) =>
            '<button class="item" data-track="' + (k + 1) + '" aria-current="' + (index === k + 1) + '"><em>' + num(k + 1) + '</em><strong>' + (quiz && answers[k] === null ? questions[k].tag : title) + '<small>' + date + '</small></strong>' + (quiz ? '<span>' + stateText(k) + '</span>' : index === k + 1 ? '' : icon('arrow')) + '</button>').join('') + '</div>' +
        (quiz ? primary('forward', pending < 0 ? '查看个人报告' : '继续第 ' + num(pending + 1) + ' 首') : ''), 'directory')
    const active = $('#tracks [aria-current=true]'), tracks = $('#tracks')
    if (active) tracks.scrollTop = active.offsetTop - (tracks.clientHeight - active.offsetHeight) / 2
    content.querySelectorAll('.item').forEach(el => el.onclick = () => tune(+el.dataset.track))
    if (quiz) $('#forward').onclick = () => pending < 0 ? report(!fromReport) : tune(pending + 1)
}
function details() {
    if (isPrompt()) { directory(); return }
    trackAnnual(mode === 'listen' ? '听盘点' : '挑战回放', '查看详情', trackName(index))
    const { title, body, view } = stories[index - 1]
    show(title, '<p class="story"><b>事件简介</b>' + body + '</p><aside><b>行业观察</b>' + view + '</aside>' + primary('forward', (mode === 'quiz' ? nextText() : index === N ? '返回目录' : '下一事件') + icon('arrow')))
    $('#forward').onclick = () => mode === 'quiz' ? advance() : index === N ? directory() : tune(index + 1)
    if (mode === 'listen') {
        content.insertAdjacentHTML('beforeend', minor('shareDetail', icon('share') + '分享年度盘点'))
        $('#shareDetail').onclick = showPoster
    }
}

function report(generate) {
    if (done() !== N) return
    cancelWarmup()
    retainRecordings(new Set())
    stopCelebration()
    panel.close(); stopVoice(); index = 0; position = destination = velocity = pulse = 0
    switchMode('report'); clearTimeout(readyTimer); traceRibbon(3); result.style.setProperty('--lines', 'url(' + ribbon.canvas.toDataURL() + ')')
    if (generate) reportSide = 0
    if (!generate || reduce.matches) { summary(); return }
    result.innerHTML = '<div class="making"><time>挑战完成　/　' + N + ' 首</time><h1>正在生成你的年度唱片</h1><p>' + total + ' 道知识题，' + (N - total) + ' 次情境选择</p><div class="award"><img alt="年度唱片" src="' + data.reward + '"></div><div class="progress">' + stories.map((_, i) => '<b style="--delay:' + i * 1.18 / (N - 1) + 's">' + num(i + 1) + '</b>').join('') + '</div><span role="status">正在收录你的选择…</span></div>'
    readyTimer = setTimeout(summary, 1880)
}
function summary() {
    const rows = stories.map((s, i) => {
        const val = isTest(i) ? (answers[i] === questions[i].answer ? '答对' : '查看错题') : questions[i].choices[answers[i]][0]
        return '<button class="review" data-review="' + (i + 1) + '"><em>' + num(i + 1) + '</em>' + s.title + '<span class="' + (val === '查看错题' ? 'wrong' : isTest(i) ? 'right' : '') + '">' + val + '</span>' + icon('arrow') + '</button>'
    })
    const sides = ['A', 'B'].map((side, i) => '<button data-side="' + i + '" aria-controls="review' + i + '">' + side + ' 面 <span>' + num(i * 5 + 1) + ' – ' + num(i * 5 + 5) + '</span></button>').join('')
    result.innerHTML = '<div class="reportBody"><time>2026 年度唱片　/　个人报告</time>' +
        '<h1>' + total + ' 道知识题，答对 <strong>' + points() + '</strong> 道</h1>' +
        '<div class="cover"><img src="' + data.sleeve + '" alt="我的年度唱片封套"></div>' +
        '<div class="myChoices"><b>经营选择</b><span>' + shortDecision() + '</span></div>' +
        '<div class="sides" aria-label="切换回顾曲目">' + sides + '</div>' +
        [0, 1].map(i => '<div class="reviewList" id="review' + i + '">' + rows.slice(5 * i, 5 * i + 5).join('') + '</div>').join('') +
        primary('makePoster', '生成分享海报') + '<div class="reportFoot">' + minor('replay', icon('bars') + '重听年度盘点') + '</div></div>'
    function setSide(i, move) {
        reportSide = i
        for (const btn of result.querySelectorAll('[data-side]')) {
            const active = +btn.dataset.side === i
            const list = $('#' + btn.getAttribute('aria-controls'))
            btn.setAttribute('aria-pressed', String(active))
            list.hidden = !active
            if (active && move) animate(list, [{ opacity: .2, transform: 'translateX(' + (i ? 6 : -6) + '%)' }, { opacity: 1, transform: 'none' }], 240)
        }
    }
    setSide(reportSide, false)
    animate(result, [{ opacity: 0 }, { opacity: 1 }], 430)
    $('#makePoster').onclick = showPoster
    $('#replay').onclick = () => { trackAnnual('听盘点', '重新收听', '个人报告'); enter('listen') }
    for (const b of result.querySelectorAll('[data-side]')) b.onclick = () => setSide(+b.dataset.side, true)
    for (const b of result.querySelectorAll('.review')) b.onclick = () => enter('quiz', +b.dataset.review, true)
}
$('#close').onclick = () => panel.close()
panel.onclick = e => { if (e.target === panel) panel.close() }
let sheetY
$('.sheetTop').onpointerdown = e => { if (e.target.closest('button')) return; sheetY = e.clientY; e.currentTarget.setPointerCapture(e.pointerId) }
$('.sheetTop').onpointerup = e => { if (e.clientY - sheetY > 45) panel.close(); sheetY = undefined }
$('.grip').onpointerdown = $('.sheetTop').onpointerdown; $('.grip').onpointerup = $('.sheetTop').onpointerup
$('#start').onclick = () => {
    if (done() === N) return report(false)
    const fresh = !done() && !challengeStarted
    challengeStarted = true
    trackAnnual('唱片挑战', fresh ? '开始挑战' : '继续挑战', '首页')
    enter('quiz', answers.indexOf(null) + 1)
}
let challengeStarted = false
$('#listen').onclick = () => { trackAnnual('听盘点', '直接听盘点', '首页'); enter('listen') }
$('#home').onclick = goHome
// Mobile Chrome may omit click on a tap immediately after a swipe. Delegate
// to the current button since the quiz replaces the controls after a submit.
let tapStart
app.addEventListener('touchstart', e => {
    const button = e.target.closest('header button,nav button')
    tapStart = button && !button.disabled && e.touches.length === 1 ? { button, touch: e.touches[0] } : null
}, { passive: true })
app.addEventListener('touchcancel', () => { tapStart = null }, { passive: true })
app.addEventListener('touchend', e => {
    const start = tapStart, end = e.changedTouches[0]
    tapStart = null
    if (!start || !end || !e.cancelable || e.defaultPrevented || end.identifier !== start.touch.identifier) return
    if (!start.button.isConnected || !start.button.contains(e.target) || Math.hypot(end.clientX - start.touch.clientX, end.clientY - start.touch.clientY) > 12) return
    e.preventDefault()
    start.button.click()
}, { passive: false })
stage.onpointerdown = e => {
    if (!index || !e.isPrimary || e.button !== 0) return
    const rect = stage.getBoundingClientRect()
    gesture = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, start: position, width: rect.width }
    velocity = 0
    stage.setPointerCapture(e.pointerId)
}
stage.onpointermove = e => {
    if (gesture?.id !== e.pointerId) return
    const diff = (gesture.x - e.clientX) / (gesture.width * .225)
    position = gesture.start + Math.max(-2, Math.min(2, diff))
    figure.style.transform = 'translateX(' + (-Math.tanh(diff) * 7) + '%)'
}
stage.onpointercancel = () => { gesture = null; figure.style.transform = '' }
stage.onpointerup = e => {
    if (!index || gesture?.id !== e.pointerId) return
    const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y, dt = e.timeStamp - gesture.t, width = gesture.width
    gesture = null; figure.style.transform = ''
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > Math.max(17, Math.min(width * .113, dt * .29))) {
        const skip = Math.min(2, Math.max(1, Math.round(Math.abs(dx) / (.225 * width))))
        const dir = dx < 0 ? 1 : -1
        tune(index + dir * skip)
    } else if (Math.hypot(dx, dy) < 10) {
        const rect = stage.getBoundingClientRect(), x = (e.clientX - rect.left) * 100 / rect.width, y = (e.clientY - rect.top) * 100 / rect.width
        const target = markers.find(m => Math.hypot(x - m.x, y - m.y) < 7.4)
        if (target) { tune(target.id); return }
        if (y < 94) details()
    }
}
stage.onclick = e => { if (index && e.detail === 0) details() }
stage.onkeydown = e => { if (index && ['Enter', ' '].includes(e.key)) { e.preventDefault(); stage.click() } }
document.onkeydown = e => {
    if (panel.open) return
    if (mode === 'report' && e.key === 'Escape') goHome()
    if (!index) return
    if (e.key === 'ArrowRight') tune(index + 1)
    if (e.key === 'ArrowLeft') tune(index - 1, -1)
    if (e.key === 'Escape') goHome()
}
trackEntry()
render()
boot().then(() => {
    homeReady = true
    audioOn()
    planAssets()
    // The company's signed configuration in index.html owns both WeChat share links.
    if (data.signPath) configureWechatShare(data.signPath, data.timeline).catch(() => console.warn('微信分享暂不可用'))
})

const canvas = document.getElementById("particles")
const ctx = canvas.getContext("2d")

function resize() {
  canvas.width = window.innerWidth
  canvas.height = window.innerHeight
}

window.addEventListener("resize", resize)
resize()

const styles = getComputedStyle(document.documentElement)

const COUNT = parseInt(styles.getPropertyValue("--particle-count"))
const SPEED = parseFloat(styles.getPropertyValue("--particle-speed"))
const WAVE = parseFloat(styles.getPropertyValue("--particle-wave-strength"))

const MIN_SIZE = parseFloat(styles.getPropertyValue("--particle-min-size"))
const MAX_SIZE = parseFloat(styles.getPropertyValue("--particle-max-size"))

const COLOR = styles.getPropertyValue("--particle-color")
const OPACITY = parseFloat(styles.getPropertyValue("--particle-opacity"))
const GLOW = parseFloat(styles.getPropertyValue("--particle-glow"))

const fps = 30
const frameInterval = 1000 / fps
const BASE_FRAME_MS = 1000 / 60
const WAVE_SPEED = 0.00006

let time = 0
let lastFrameTime = 0

class Particle {

  constructor() {
    this.reset()
  }

  reset() {

    this.x = Math.random() * canvas.width
    this.y = Math.random() * canvas.height

    this.baseY = this.y

    this.size = MIN_SIZE + Math.random() * (MAX_SIZE - MIN_SIZE)

    this.depth = Math.random()

    this.speed = SPEED * (0.5 + this.depth * 1.5)

    this.phase = Math.random() * Math.PI * 2

    this.vx = (Math.random() - 0.5) * this.speed
  }

  update(delta) {

    const deltaFrames = delta / BASE_FRAME_MS

    this.x += this.vx * deltaFrames

    const wave =
      Math.sin(time * WAVE_SPEED + this.phase) *
      WAVE *
      (0.5 + this.depth)

    this.y = this.baseY + wave * 60

    if (this.x > canvas.width + 50) {
      this.x = -50
      this.baseY = Math.random() * canvas.height
    }

    if (this.x < -50) {
      this.x = canvas.width + 50
      this.baseY = Math.random() * canvas.height
    }
  }

  draw() {

    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)

    ctx.fillStyle = `rgba(${COLOR}, ${OPACITY * (0.5 + this.depth)})`

    ctx.shadowBlur = GLOW * this.depth
    ctx.shadowColor = `rgba(${COLOR},1)`

    ctx.fill()
  }

}

const particles = []

for (let i = 0; i < COUNT; i++) {
  particles.push(new Particle())
}

function animate(currentTime) {

  const delta = currentTime - lastFrameTime

  if (delta >= frameInterval) {
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    time = currentTime

    particles.forEach(p => {
      p.update(delta)
      p.draw()
    })

    lastFrameTime = currentTime
  }

  requestAnimationFrame(animate)

}

requestAnimationFrame(animate)
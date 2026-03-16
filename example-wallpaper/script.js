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

let time = 0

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

  update() {

    this.x += this.vx

    const wave =
      Math.sin(time * 0.001 + this.phase) *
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

function animate() {

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  particles.forEach(p => {
    p.update()
    p.draw()
  })

  time++

  requestAnimationFrame(animate)

}

animate()
// Orthographic projection of a bound stack. Each sheet curves out from
// the spine. The highlighted leaf moves with the selected reporting period.
export function drawVolume(ctx: CanvasRenderingContext2D, time: number, cursor: number) {
  const dx = 218, dy = -116
  const spine = [310, 504]
  const count = 48
  const sin = Math.sin, cos = Math.cos
  ctx.clearRect(0, 0, 840, 640)
  ctx.save()
  ctx.translate(410, 537)
  ctx.scale(1, .185)
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 350)
  shadow.addColorStop(0, 'rgba(30,22,13,.27)')
  shadow.addColorStop(.54, 'rgba(40,31,24,.10)')
  shadow.addColorStop(1, 'rgba(40,31,24,0)')
  ctx.fillStyle = shadow
  ctx.fillRect(-350,-350,700,700)
  ctx.restore()

  for (let i = 0; i <= count; i++) {
    const t = (i / count) * 2 - 1
    const highlight = i === 25
    const distance = (i - 25) / 8
    const lift = Math.exp(-distance * distance)
    const angle = t * 1.33 + .115 * Math.tanh(distance * 3) +
      .09 * sin(time * .83 - t * 3) * (1 - t * t) + (cursor - .5) * .56 * lift
    const x = spine[0] + 17 * t, y = spine[1] + 6 * Math.abs(t) + 5 * t
    const length = 312 + (highlight ? 20 : 0)
    const tipX = x + length * .893 * sin(angle)
    const tipY = y - length * (.96 * cos(angle) - .30 * sin(angle))
    const ax = x + 15 * t
    const ay = y - 126 + 80 * t * t + 19 * t
    const bx = x + (tipX - x) * .58
    const by = tipY + 80 * cos(angle) - 32 * Math.abs(t)
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.bezierCurveTo(ax,ay,bx,by,tipX,tipY)
    ctx.lineTo(tipX+dx,tipY+dy)
    ctx.bezierCurveTo(bx+dx,by+dy,ax+dx,ay+dy,x+dx,y+dy)
    ctx.closePath()
    const face = ctx.createLinearGradient(x,y,tipX,tipY)
    const variation = 9 * sin(i * 71)
    const shade = (v: number) => {
      const c = Math.round(Math.min(250, v + variation))
      return 'rgb('+c+','+(c-2)+','+(c-6)+')'
    }
    const cover = i === count || i === 0
    face.addColorStop(0, highlight ? '#832000' : cover ? '#191a19' : shade(45))
    face.addColorStop(.27, highlight ? '#ea3909' : cover ? '#30302f' : shade(123))
    face.addColorStop(.72, highlight ? '#ff4f11' : cover ? '#17191a' : shade(218))
    face.addColorStop(1, highlight ? '#ff6b28' : cover ? '#393936' : shade(243))
    ctx.fillStyle = face
    ctx.fill()
    ctx.lineWidth = highlight ? 2.3 : 1.05
    ctx.strokeStyle = highlight ? '#ff4815' : cover ? '#111' : '#4a4842'
    ctx.stroke()

    if (!cover && !highlight) continue
    ctx.save()
    ctx.clip()
    // A printed ruling follows the curvature of the sheet.
    for (let row = 1; row <= 24; row++) {
      if (row % 6 === 0) continue
      const p = row / 28
      const q = 1 - p
      const posX = q*q*q*x + 3*q*q*p*ax + 3*q*p*p*bx + p*p*p*tipX
      const posY = q*q*q*y + 3*q*q*p*ay + 3*q*p*p*by + p*p*p*tipY
      ctx.beginPath()
      const end = row % 6 === 5 ? .57 : .9
      ctx.moveTo(posX + dx * .10, posY + dy * .10)
      ctx.lineTo(posX + dx * end, posY + dy * end)
      ctx.lineWidth = row % 6 === 1 ? 1.8 : .8
      ctx.strokeStyle = '#fff7e888'
      ctx.stroke()
    }
    ctx.restore()
  }
}

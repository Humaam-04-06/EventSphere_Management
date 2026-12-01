/* eslint-disable */
"use client"

import { useRef, useEffect, type CSSProperties } from "react"
import { resolveCssColor, useTheme } from "@/lib/theme"
import { getDevicePerformanceProfile } from "@/lib/performance"
const useIsStaticRenderer = () => false

interface KineticGridProps {
    background?: string
    dotColor?: string
    lineColor?: string
    trailColor?: string
    spacing?: number // grid spacing in px
    radius?: number // cursor attraction radius in px
    strength?: number // 1-10 attraction strength
    trail?: boolean // show cursor trail line
    style?: CSSProperties
    className?: string
}

/**
 * Kinetic Grid
 *
 * A reactive dot grid that is pulled toward the cursor within a chosen
 * radius, with a trail line that follows the mouse as it moves.
 *
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight any-prefer-fixed
 * @framerIntrinsicWidth 600
 * @framerIntrinsicHeight 600
 */
export default function KineticGrid(props: KineticGridProps) {
    props = { ...COMPONENT_DEFAULTS, ...props }
    const {
        background = "var(--bg-app)",
        dotColor = "var(--text-primary)",
        lineColor = "var(--color-primary)",
        trailColor = "var(--color-salmon)",
        spacing = 50,
        radius = 200,
        strength = 4,
        trail = false,
        className,
    } = props

    const hostRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const mouseRef = useRef({ x: -9999, y: -9999, active: false })
    const trailRef = useRef<{ x: number; y: number; t: number }[]>([])
    const isStatic = useIsStaticRenderer()
    const { theme } = useTheme()

    useEffect(() => {
        const host = hostRef.current
        const canvas = canvasRef.current
        if (!host || !canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        const resolvedDot = resolveCssColor(dotColor, "#282c20")
        const resolvedLine = resolveCssColor(lineColor, "#d2ff00")
        const resolvedTrail = resolveCssColor(trailColor, "#b2c73a")

        const GAP = Math.max(8, spacing)
        const R = Math.max(1, radius)
        const PULL = (Math.max(1, Math.min(10, strength)) / 10) * 4

        let W = 1
        let H = 1
        let cols: {
            hx: number
            hy: number
            x: number
            y: number
            vx: number
            vy: number
        }[][] = []
        let dots: {
            hx: number
            hy: number
            x: number
            y: number
            vx: number
            vy: number
        }[] = []

        const build = (mw?: number, mh?: number) => {
            const r = host.getBoundingClientRect()
            W = Math.max(1, Math.floor(mw ?? r.width))
            H = Math.max(1, Math.floor(mh ?? r.height))
            const dpr = window.devicePixelRatio || 1
            canvas.width = Math.floor(W * dpr)
            canvas.height = Math.floor(H * dpr)
            canvas.style.width = W + "px"
            canvas.style.height = H + "px"
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

            cols = []
            dots = []
            const nCols = Math.floor(W / GAP) + 2
            const nRows = Math.floor(H / GAP) + 2
            for (let c = 0; c < nCols; c++) {
                const col: typeof dots = []
                for (let rIdx = 0; rIdx < nRows; rIdx++) {
                    const hx = c * GAP
                    const hy = rIdx * GAP
                    const d = { hx, hy, x: hx, y: hy, vx: 0, vy: 0 }
                    col.push(d)
                    dots.push(d)
                }
                cols.push(col)
            }
        }
        // One-shot grid render for the Framer canvas / thumbnail (no cursor,
        // no animation) — draws the full mesh at home positions so the grid
        // fills the whole component instead of a top-left patch.
        const drawStatic = () => {
            ctx.clearRect(0, 0, W, H)
            ctx.globalAlpha = 0.14
            ctx.strokeStyle = lineColor
            ctx.lineWidth = 0.75
            for (let c = 0; c < cols.length; c++) {
                for (let rIdx = 0; rIdx < cols[c].length; rIdx++) {
                    const d = cols[c][rIdx]
                    const right = cols[c + 1]?.[rIdx]
                    const down = cols[c]?.[rIdx + 1]
                    if (right) {
                        ctx.beginPath()
                        ctx.moveTo(d.hx, d.hy)
                        ctx.lineTo(right.hx, right.hy)
                        ctx.stroke()
                    }
                    if (down) {
                        ctx.beginPath()
                        ctx.moveTo(d.hx, d.hy)
                        ctx.lineTo(down.hx, down.hy)
                        ctx.stroke()
                    }
                }
            }
            ctx.globalAlpha = 0.4
            ctx.fillStyle = dotColor
            for (const d of dots) {
                ctx.beginPath()
                ctx.arc(d.hx, d.hy, 1.2, 0, 2 * Math.PI)
                ctx.fill()
            }
            ctx.globalAlpha = 1
        }

        build()

        const ro =
            typeof ResizeObserver !== "undefined"
                ? new ResizeObserver((entries) => {
                      // contentRect is the reliable size — getBoundingClientRect
                      // can be stale (pre-layout) when the effect first runs.
                      const cr = entries[0]?.contentRect
                      build(cr?.width, cr?.height)
                      if (isStatic) drawStatic()
                  })
                : null
        ro?.observe(host)

        // Static or low-spec device: draw once cleanly and avoid continuous RAF/pointer loops
        const perf = getDevicePerformanceProfile()
        if (isStatic || perf.isLowSpec) {
            drawStatic()
            return () => ro?.disconnect()
        }

        let cachedRect = canvas.getBoundingClientRect()
        let isVisible = true
        let raf = 0

        const setMouse = (clientX: number, clientY: number) => {
            const r = cachedRect
            const mx = clientX - r.left
            const my = clientY - r.top
            mouseRef.current.x = mx
            mouseRef.current.y = my
            mouseRef.current.active = true
            const now = performance.now()
            const tr = trailRef.current
            tr.push({ x: mx, y: my, t: now })
            if (tr.length > 80) tr.shift()
            if (!raf && isVisible && !document.hidden) {
                raf = requestAnimationFrame(frame)
            }
        }

        const onMove = (e: MouseEvent) => {
            cachedRect = canvas.getBoundingClientRect()
            setMouse(e.clientX, e.clientY)
        }
        const onWindowMove = (e: MouseEvent) => {
            if (!isVisible) return
            const r = cachedRect
            if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
                setMouse(e.clientX, e.clientY)
            } else if (mouseRef.current.active) {
                onLeave()
            }
        }
        const onLeave = () => {
            mouseRef.current.active = false
            mouseRef.current.x = -9999
            mouseRef.current.y = -9999
        }
        const onTouch = (e: TouchEvent) => {
            const t = e.touches[0]
            if (t) {
                cachedRect = canvas.getBoundingClientRect()
                setMouse(t.clientX, t.clientY)
            }
        }

        const onScrollOrResize = () => {
            cachedRect = canvas.getBoundingClientRect()
        }

        const io =
            typeof IntersectionObserver !== "undefined"
                ? new IntersectionObserver(
                      (entries) => {
                          isVisible = Boolean(entries[0]?.isIntersecting)
                          if (isVisible) {
                              cachedRect = canvas.getBoundingClientRect()
                              if (!raf && !document.hidden) raf = requestAnimationFrame(frame)
                          }
                      },
                      { threshold: 0.01 }
                  )
                : null
        io?.observe(host)

        host.addEventListener("mousemove", onMove, { passive: true })
        host.addEventListener("mouseleave", onLeave)
        host.addEventListener("touchmove", onTouch, { passive: true })
        host.addEventListener("touchend", onLeave)
        window.addEventListener("mousemove", onWindowMove, { passive: true })
        window.addEventListener("scroll", onScrollOrResize, { passive: true })

        function frame() {
            raf = 0
            if (!isVisible || document.hidden) return

            const m = mouseRef.current
            ctx.clearRect(0, 0, W, H)

            let moving = m.active
            // Update dot physics: spring home + attraction toward cursor.
            for (const d of dots) {
                let ax = (d.hx - d.x) * 0.08
                let ay = (d.hy - d.y) * 0.08
                if (m.active) {
                    const dx = m.x - d.x
                    const dy = m.y - d.y
                    const dist = Math.sqrt(dx * dx + dy * dy)
                    if (dist < R && dist > 0.001) {
                        const f = (1 - dist / R) * PULL
                        ax += (dx / dist) * f
                        ay += (dy / dist) * f
                    }
                }
                d.vx = (d.vx + ax) * 0.82
                d.vy = (d.vy + ay) * 0.82
                d.x += d.vx
                d.y += d.vy
                if (!moving && (Math.abs(d.vx) > 0.02 || Math.abs(d.vy) > 0.02)) {
                    moving = true
                }
            }

            // Grid mesh lines (brighten near the cursor).
            for (let c = 0; c < cols.length; c++) {
                for (let rIdx = 0; rIdx < cols[c].length; rIdx++) {
                    const d = cols[c][rIdx]
                    const right = cols[c + 1]?.[rIdx]
                    const down = cols[c]?.[rIdx + 1]
                    const prox = m.active
                        ? Math.max(
                              0,
                              1 -
                                  Math.sqrt(
                                      (m.x - d.x) ** 2 + (m.y - d.y) ** 2
                                  ) /
                                      R
                          )
                        : 0
                    if (right) {
                        ctx.globalAlpha = 0.06 + prox * 0.7
                        ctx.strokeStyle = resolvedLine
                        ctx.lineWidth = 0.5 + prox * 1.5
                        ctx.beginPath()
                        ctx.moveTo(d.x, d.y)
                        ctx.lineTo(right.x, right.y)
                        ctx.stroke()
                    }
                    if (down) {
                        ctx.globalAlpha = 0.06 + prox * 0.7
                        ctx.strokeStyle = resolvedLine
                        ctx.lineWidth = 0.5 + prox * 1.5
                        ctx.beginPath()
                        ctx.moveTo(d.x, d.y)
                        ctx.lineTo(down.x, down.y)
                        ctx.stroke()
                    }
                }
            }

            // Dots.
            for (const d of dots) {
                const prox = m.active
                    ? Math.max(
                          0,
                          1 - Math.sqrt((m.x - d.x) ** 2 + (m.y - d.y) ** 2) / R
                      )
                    : 0
                ctx.globalAlpha = 0.22 + prox * 0.78
                ctx.fillStyle = resolvedDot
                ctx.beginPath()
                ctx.arc(d.x, d.y, 0.8 + prox * 2.2, 0, 2 * Math.PI)
                ctx.fill()
            }

            // Cursor trail line — visible on plain mouse move, fades out.
            if (trail && trailRef.current.length > 1) {
                const now = performance.now()
                const tr = trailRef.current
                ctx.lineCap = "round"
                ctx.lineJoin = "round"
                for (let i = 1; i < tr.length; i++) {
                    const a = tr[i - 1]
                    const b = tr[i]
                    const age = now - b.t
                    if (age > 260) continue
                    moving = true
                    ctx.globalAlpha = Math.max(0, 1 - age / 260) * 0.85
                    ctx.strokeStyle = resolvedTrail
                    ctx.lineWidth = 2
                    ctx.beginPath()
                    ctx.moveTo(a.x, a.y)
                    ctx.lineTo(b.x, b.y)
                    ctx.stroke()
                }
            }

            ctx.globalAlpha = 1
            if (moving) {
                raf = requestAnimationFrame(frame)
            }
        }
        drawStatic()

        return () => {
            if (raf) cancelAnimationFrame(raf)
            io?.disconnect()
            ro?.disconnect()
            host.removeEventListener("mousemove", onMove)
            host.removeEventListener("mouseleave", onLeave)
            host.removeEventListener("touchmove", onTouch)
            host.removeEventListener("touchend", onLeave)
            window.removeEventListener("mousemove", onWindowMove)
            window.removeEventListener("scroll", onScrollOrResize)
        }
    }, [
        background,
        dotColor,
        lineColor,
        trailColor,
        spacing,
        radius,
        strength,
        trail,
        isStatic,
        theme,
    ])

    return (
        <div
            ref={hostRef}
            className={className}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                background,
                cursor: "crosshair",
                ...(props.style || {}),
            }}
        >
            <canvas
                ref={canvasRef}
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    pointerEvents: "none",
                }}
            />
        </div>
    )
}

const COMPONENT_DEFAULTS = {
    background: "var(--bg-app)",
    dotColor: "var(--text-primary)",
    lineColor: "var(--color-primary)",
    trail: false,
    trailColor: "var(--color-salmon)",
    spacing: 30,
    radius: 400,
    strength: 4,
}

KineticGrid.displayName = "Kinetic Grid"

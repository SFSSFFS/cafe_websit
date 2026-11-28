
const canvas = document.getElementById("storyCanvas");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canvas && !prefersReducedMotion) {
    const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: true
    });

    if (gl) {
        const vertexShaderSource = `
            attribute vec2 a_position;

            void main() {
                gl_Position = vec4(a_position, 0.0, 1.0);
            }
        `;

        const fragmentShaderSource = `
            precision mediump float;

            uniform vec2 u_resolution;
            uniform float u_time;
            uniform vec2 u_mouse;

            float random(vec2 p) {
                return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
            }

            float noise(vec2 p) {
                vec2 i = floor(p);
                vec2 f = fract(p);

                f = f * f * (3.0 - 2.0 * f);

                return mix(
                    mix(random(i), random(i + vec2(1.0, 0.0)), f.x),
                    mix(random(i + vec2(0.0, 1.0)), random(i + vec2(1.0, 1.0)), f.x),
                    f.y
                );
            }

            void main() {
                vec2 uv = gl_FragCoord.xy / u_resolution.xy;
                vec2 p = uv * 3.0;

                float t = u_time * 0.12;

                float n1 = noise(p + vec2(t, -t * 0.6));
                float n2 = noise(p * 1.8 - vec2(t * 0.5, t));

                float wave = sin(
                    uv.x * 10.0 +
                    n1 * 5.0 +
                    u_time * 0.2
                );

                float lines = smoothstep(
                    0.96,
                    1.0,
                    abs(wave)
                );

                float glow = smoothstep(
                    0.25,
                    0.85,
                    n1 * 0.6 + n2 * 0.4
                );

                float mouseDistance = distance(uv, u_mouse);
                float mouseGlow = exp(-mouseDistance * 5.0) * 0.12;

                vec3 background = vec3(0.09, 0.08, 0.07);
                vec3 espresso = vec3(0.22, 0.14, 0.10);
                vec3 gold = vec3(0.72, 0.56, 0.35);

                vec3 color = mix(
                    background,
                    espresso,
                    glow * 0.65
                );

                color += gold * (lines * 0.22 + mouseGlow);

                gl_FragColor = vec4(color, 0.72);
            }
        `;

        function createShader(type, source) {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);

            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
                console.error(gl.getShaderInfoLog(shader));
                gl.deleteShader(shader);
                return null;
            }

            return shader;
        }

        const vertexShader = createShader(
            gl.VERTEX_SHADER,
            vertexShaderSource
        );

        const fragmentShader = createShader(
            gl.FRAGMENT_SHADER,
            fragmentShaderSource
        );

        if (vertexShader && fragmentShader) {
            const program = gl.createProgram();

            gl.attachShader(program, vertexShader);
            gl.attachShader(program, fragmentShader);
            gl.linkProgram(program);

            if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
                gl.useProgram(program);

                const vertices = new Float32Array([
                    -1, -1,
                     1, -1,
                    -1,  1,
                    -1,  1,
                     1, -1,
                     1,  1
                ]);

                const buffer = gl.createBuffer();
                gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
                gl.bufferData(
                    gl.ARRAY_BUFFER,
                    vertices,
                    gl.STATIC_DRAW
                );

                const positionLocation = gl.getAttribLocation(
                    program,
                    "a_position"
                );

                gl.enableVertexAttribArray(positionLocation);
                gl.vertexAttribPointer(
                    positionLocation,
                    2,
                    gl.FLOAT,
                    false,
                    0,
                    0
                );

                const resolutionLocation = gl.getUniformLocation(
                    program,
                    "u_resolution"
                );

                const timeLocation = gl.getUniformLocation(
                    program,
                    "u_time"
                );

                const mouseLocation = gl.getUniformLocation(
                    program,
                    "u_mouse"
                );

                let mouseX = 0.5;
                let mouseY = 0.5;
                let animationFrame;
                let sectionIsVisible = !("IntersectionObserver" in window);
                let pageIsVisible = !document.hidden;

                canvas.addEventListener("pointermove", (event) => {
                    const rect = canvas.getBoundingClientRect();

                    mouseX = (event.clientX - rect.left) / rect.width;
                    mouseY = 1.0 - (event.clientY - rect.top) / rect.height;
                });

                function resizeCanvas() {
                    const rect = canvas.getBoundingClientRect();
                    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

                    canvas.width = Math.round(rect.width * dpr);
                    canvas.height = Math.round(rect.height * dpr);

                    gl.viewport(0, 0, canvas.width, canvas.height);
                }

                function render(time) {
                    if (!sectionIsVisible || !pageIsVisible) {
                        animationFrame = 0;
                        return;
                    }

                    gl.uniform2f(
                        resolutionLocation,
                        canvas.width,
                        canvas.height
                    );

                    gl.uniform1f(timeLocation, time * 0.001);

                    gl.uniform2f(
                        mouseLocation,
                        mouseX,
                        mouseY
                    );

                    gl.drawArrays(gl.TRIANGLES, 0, 6);

                    animationFrame = requestAnimationFrame(render);
                }

                resizeCanvas();
                function updateAnimationState() {
                    if (sectionIsVisible && pageIsVisible && !animationFrame) {
                        animationFrame = requestAnimationFrame(render);
                    } else if ((!sectionIsVisible || !pageIsVisible) && animationFrame) {
                        cancelAnimationFrame(animationFrame);
                        animationFrame = 0;
                    }
                }

                if ("IntersectionObserver" in window) {
                    const observer = new IntersectionObserver((entries) => {
                        sectionIsVisible = entries[0].isIntersecting;
                        updateAnimationState();
                    }, { threshold: 0.01 });
                    observer.observe(canvas);
                }

                document.addEventListener("visibilitychange", () => {
                    pageIsVisible = !document.hidden;
                    updateAnimationState();
                });

                updateAnimationState();

                window.addEventListener("resize", resizeCanvas);
            }
        }
    } else {
        console.warn("WebGL is not supported by this browser.");
    }
}

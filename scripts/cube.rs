// Offline cube illustration. March rounded cubies and raised face tiles.
use std::{env, fs};
type V = [f32; 3];
fn add(a: V, b: V, t: f32) -> V {
    [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t]
}
fn dot(a: V, b: V) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
fn unit(a: V) -> V {
    add([0.; 3], a, 1. / dot(a, a).sqrt())
}
fn rot(mut p: V, i: usize, j: usize, t: f32) -> V {
    let (s, c) = t.sin_cos();
    let x = p[i];
    p[i] = x * c - p[j] * s;
    p[j] = x * s + p[j] * c;
    p
}
fn cam(p: V) -> V {
    rot(rot(rot(p, 0, 1, -0.12), 1, 2, -0.52), 2, 0, 0.79)
}
fn rb(q: V, r: f32) -> f32 {
    let m = q.map(|x| x.max(0.));
    dot(m, m).sqrt() + q[0].max(q[1]).max(q[2]).min(0.) - r
}
fn sdf(p: V, n: f32) -> (f32, usize) {
    let h = (n - 1.) / 2.;
    let mut best = (10., 0);
    for top in [false, true] {
        let a = if top { rot(p, 0, 2, 0.26) } else { p };
        let mut k = a.map(|v| (v + h).round().clamp(0., n - 1.) - h);
        k[1] = if top { h } else { k[1].min(h - 1.) };
        let d = add(a, k, -1.).map(f32::abs);
        let black = rb(d.map(|x| x - 0.412), 0.083);
        if black < best.0 {
            best = (black, 0)
        }
        for i in 0..3 {
            if k[i].abs() < h || a[i] * k[i] < 0.0 {
                continue;
            }
            let u = d[(i + 1) % 3];
            let v = d[(i + 2) % 3];
            let w = rb([u - 0.353, v - 0.353, 0.], 0.083);
            let t = rb([w + 0.016, (d[i] - 0.49).abs() - 0.015, 0.], 0.016);
            let mut c =
                1 + ((k[0] + h + 5. * (k[1] + h) + 3. * (k[2] + h) + 2. * i as f32) as usize % 6);
            if n == 3. {
                let (x, y, z) = (
                    (k[0] + 1.) as usize,
                    (1. - k[1]) as usize,
                    (k[2] + 1.) as usize,
                );
                c = match i {
                    1 => [1, 3, 6, 1, 1, 5, 1, 6, 3][z * 3 + x],
                    2 => [5, 5, 2, 5, 2, 4, 2, 6, 5][y * 3 + x],
                    _ => [4, 1, 3, 3, 3, 1, 2, 5, 4][y * 3 + 2 - z],
                };
            }
            if t < best.0 {
                best = (t, c)
            }
        }
    }
    best
}
fn main() {
    let n: f32 = env::args().nth(1).unwrap().parse().unwrap();
    let size = 1100;
    let mut buf = vec![];
    let eye = cam([0., 0., n * 5.6]);
    for j in 0..size {
        for i in 0..size {
            let ray = unit(cam([
                (i as f32 / size as f32 - 0.5) * 2.12,
                (0.5 - j as f32 / size as f32) * 2.12,
                -5.6,
            ]));
            let mut p = add(eye, ray, n * 4.6);
            let mut color = [0u8; 4];
            for _ in 0..90 {
                let (d, c) = sdf(p, n);
                if d < 0.0003 {
                    let axis = [[1., 0., 0.], [0., 1., 0.], [0., 0., 1.]];
                    let m = unit(
                        axis.map(|a| sdf(add(p, a, 0.001), n).0 - sdf(add(p, a, -0.001), n).0),
                    );
                    let view = dot(m, ray).abs().min(1.);
                    let l = unit([-0.35, 0.85, 0.35]);
                    let shine = dot(m, unit(add(l, ray, -1.))).max(0.).powi(34);
                    let q = add(ray, m, 2. * view);
                    let edge = (1. - view).powi(3);
                    let light = 0.91 + 0.15 * dot(m, l) + 0.06 * (p[1] - p[0]) / n;
                    let base: V = [
                        [17., 22., 32.],
                        [255., 211., 12.],
                        [255., 41., 36.],
                        [9., 111., 255.],
                        [250., 253., 255.],
                        [0., 205., 112.],
                        [255., 112., 4.],
                    ][c];
                    let gloss = if c == 0 {
                        shine * 96. + edge * 39. + (q[1] - 0.45).max(0.) * 35.
                    } else {
                        shine * 45. + edge * 65. + (q[1] - 0.7).max(0.) * 13.
                    };
                    let ao = (sdf(add(p, m, 0.12), n).0 / 0.12).clamp(0.18, 1.);
                    for k in 0..3 {
                        color[k] = ((base[k] * light + gloss) * (0.36 + 0.64 * ao)) as u8
                    }
                    color[3] = 255;
                    break;
                }
                p = add(p, ray, d.max(0.001));
                if dot(p, ray) > n {
                    break;
                }
            }
            buf.extend(color)
        }
    }
    fs::write(format!(".taste-skill/{n}.rgba"), buf).unwrap()
}

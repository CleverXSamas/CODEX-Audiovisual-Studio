import React from 'react';
import {Easing, interpolate} from 'remotion';

const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const cross = ([a,b,c], [d,e,f]) => [b*f-c*e, c*d-a*f, a*e-b*d];
const scale = (v, k) => v.map((x) => x*k);
const unit = (v) => scale(v, 1 / Math.hypot(...v));
const minus = (a, b) => a.map((x, i) => x-b[i]);
const center = (points) => points[0].map((_, i) =>
  points.reduce((sum, p) => sum+p[i], 0) / points.length
);

const tetrahedron = [[1,1,1], [1,-1,-1], [-1,1,-1], [-1,-1,1]];
const octahedron = Array.from({length: 8}, (_, i) =>
  [[i & 1 ? -1 : 1,0,0], [0,i & 2 ? -1 : 1,0], [0,0,i & 4 ? -1 : 1]]
);
const meshes = {
  4: tetrahedron.map((_, i) => tetrahedron.filter((_, j) => i !== j).map((v) => unit(v))),
  8: octahedron
};

function rotate([x,y,z], pitch, yaw, roll) {
  const a = y*Math.cos(pitch)-z*Math.sin(pitch);
  const b = y*Math.sin(pitch)+z*Math.cos(pitch);
  const c = x*Math.cos(yaw)+b*Math.sin(yaw);
  return [c*Math.cos(roll)-a*Math.sin(roll), c*Math.sin(roll)+a*Math.cos(roll), b*Math.cos(yaw)-x*Math.sin(yaw)];
}

export function Die({x, y, radius, sides, value, time, delay = 0, color = 'red'}) {
  const faces = meshes[sides];
  const target = faces[value-1];
  const normal = unit(center(target));
  const top = unit(minus(target[0], center(target)));
  const right = unit(cross(top, normal));
  const phase = interpolate(time-delay, [0, 1.9], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)
  });
  const lift = Math.sin(phase*Math.PI)*92;
  const spin = 1-phase;
  const view = (point) => rotate(
    [dot(point,right), -dot(point,top), dot(point,normal)],
    spin*14+0.15, spin*21-0.12, spin*11+0.12
  );
  const project = ([a,b,c]) => {
    const perspective = radius * 3.9 / (3.9-c);
    return [a * perspective, b * perspective];
  };
  const visible = faces.map((face,i) => {
    const corners = face.map(view);
    const middle = center(corners);
    const faceNormal = unit(cross(minus(corners[1],corners[0]), minus(corners[2],corners[0])));
    return {i, middle, corners, light: dot(unit(middle), [-0.4,-0.45,0.78]), visible: dot(scale(faceNormal, Math.sign(dot(faceNormal,middle))), minus([0,0,3.9],middle)) > 0};
  }).filter((face) => face.visible).sort((a,b) => a.middle[2]-b.middle[2]);

  return <g transform={`translate(${x} ${y})`}>
    <ellipse cy={radius*0.66} rx={radius*(0.68+spin*0.2)} ry={radius*0.11} fill="#35241a" opacity={0.15+phase*0.11}/>
    <g transform={`translate(${spin*-48} ${-lift})`}>
      {visible.map(({i,middle,corners,light}) => {
        const [cx,cy] = project(middle);
        const fill = color === 'red' ? `hsl(13 54% ${27+light*13}%)` : `hsl(38 38% ${43+light*14}%)`;
        return <g key={i}>
          <polygon points={corners.map(project).map((p) => p.join(',')).join(' ')} fill={fill}
            stroke="#ead3a0" strokeWidth="2.5" strokeLinejoin="round"/>
          <text x={cx} y={cy+radius*0.13} textAnchor="middle" fontSize={radius*0.38}
            fontFamily="Bitstream Charter, serif" fill="#fff4dd">{i+1}</text>
        </g>;
      })}
    </g>
  </g>;
}

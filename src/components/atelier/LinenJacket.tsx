import React from 'react';
import {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Pattern,
  Stop,
  Use,
} from 'react-native-svg';
import { useAtelierColors } from '../../theme/atelier';
export const LinenPaint = React.memo(function LinenPaint() {
  const c = useAtelierColors();
  return (
    <Defs>
      <LinearGradient id="tm-textile" x1="0%" x2="100%" y1="5%" y2="30%">
        <Stop offset={0} stopColor={c.low} />
        <Stop offset={0.14} stopColor={c.high} />
        <Stop offset={0.24} stopColor={c.mid} />
        <Stop offset={0.26} stopColor={c.low} />
        <Stop offset={0.32} stopColor={c.mid} />
        <Stop offset={0.54} stopColor={c.high} />
        <Stop offset={0.78} stopColor={c.mid} />
        <Stop offset={0.86} stopColor={c.low} />
        <Stop offset={1} stopColor={c.mid} />
      </LinearGradient>
      <LinearGradient id="tm-sleeve" x1="0%" y1="0%" x2="100%" y2="0%">
        <Stop offset={0} stopColor={c.mid} />
        <Stop offset={0.38} stopColor={c.high} />
        <Stop offset={0.7} stopColor={c.mid} />
        <Stop offset={1} stopColor={c.low} />
      </LinearGradient>
      <LinearGradient id="tm-lapel" x1="0%" x2="95%" y1="0%" y2="65%">
        <Stop offset={0} stopColor={c.mid} />
        <Stop offset={0.46} stopColor={c.high} />
        <Stop offset={1} stopColor={c.mid} />
      </LinearGradient>
      <LinearGradient id="tm-button" x2="70%" y2="100%" x1="0%" y1="0%">
        <Stop offset={0} stopColor="#eedbb7" />
        <Stop offset={0.37} stopColor="#674632" />
        <Stop offset={1} stopColor="#271a18" />
      </LinearGradient>
      <Pattern
        id="tm-linen"
        width={4}
        height={4}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(24)"
      >
        <Path
          d="M0 0V4M2 0V4M0 0H4M0 2H4"
          stroke="#49302a"
          strokeWidth={0.35}
          strokeOpacity={0.32}
        />
        <Path
          d="M1 0V4M0 3H4"
          stroke="#fff"
          strokeWidth={0.5}
          strokeOpacity={0.47}
        />
      </Pattern>
    </Defs>
  );
});
export const JacketCut = React.memo(function JacketCut() {
  const c = useAtelierColors();
  return (
    <Defs>
      <Path
        id="tm-cut"
        d="M179 138L149 146Q139 148 137 162L131 186L132 190L128 195L129 199L126 202L126 208L123 212L142 217L146 211L141 234Q154 241 188 241Q198 240 201 227Q202 241 218 241Q244 240 259 234L254 211L258 217L277 212L274 207L275 202L271 198L272 194L268 190L269 186L263 160Q261 149 251 146L221 138L201 181Z"
      />
      <Path
        id="tm-arm"
        d="M146 148Q138 151 135 171L131 185L132 189L128 196L129 199L125 203L127 207L123 212L142 217L146 212L149 210L150 205L153 203L153 198L155 195L154 190Q161 161 146 148Z"
      />
      <Path
        id="tm-lapel-left"
        d="M179 138L162 143L157 159L169 157L159 163L202 207L204 196Z"
      />
      <Path
        id="tm-lapel-right"
        d="M221 138L237 143L243 158L231 157L241 162L203 197L200 188Z"
      />
      <G id="tm-sleeve-pair">
        <Use href="#tm-arm" fill="url(#tm-sleeve)" />
        <Path
          d="M132 182Q149 184 155 192Q139 186 132 188ZM128 195Q141 193 153 203Q142 198 128 198ZM127 206Q139 205 146 212L127 208Z"
          fill={c.low}
          opacity={0.86}
        />
        <Path
          d="M132 189Q148 190 153 197M130 199Q140 198 151 205M127 207L146 212M143 154Q151 159 151 177"
          stroke={c.high}
          fill="none"
          strokeWidth={1.1}
        />
      </G>
      <G id="tm-outline" fill="none" strokeWidth={0.96}>
        <Use href="#tm-cut" />
        <Use href="#tm-arm" />
        <Use href="#tm-arm" transform="translate(400 0) scale(-1 1)" />
        <Use href="#tm-lapel-left" />
        <Use href="#tm-lapel-right" />
        <Path d="M132 188L154 195M128 197L152 202M126 206L146 211M268 188L246 195M272 197L248 202M274 206L254 211" />
        <Path d="M202 206L201 227M150 204L180 208L178 215L149 211ZM220 208L250 204L251 211L222 215ZM221 176L244 173L244 176L221 179Z" />
        <Circle cx={199.5} cy={207} r={3} />
      </G>
    </Defs>
  );
});
export const LinenJacket = React.memo(function LinenJacket() {
  const c = useAtelierColors();
  return (
    <G>
      <Use
        href="#tm-cut"
        transform="translate(1 2)"
        fill="#21191c"
        opacity={0.25}
      />
      <Use href="#tm-cut" fill="url(#tm-textile)" />
      <Path
        d="M157 153L197 218L199 206L160 153ZM242 158L205 204L203 191Z"
        fill={c.low}
        opacity={0.55}
      />
      <Path
        d="M168 180Q181 200 169 234M230 181Q218 205 237 235"
        fill="none"
        stroke={c.low}
        strokeWidth={1.5}
        opacity={0.58}
      />
      <Use href="#tm-lapel-right" fill="url(#tm-lapel)" />
      <Use href="#tm-lapel-left" fill="url(#tm-lapel)" />
      <Path
        d="M163 160L201 202M236 162L205 191M202 210L202 229"
        stroke={c.high}
        strokeWidth={1}
        fill="none"
      />
      <Use href="#tm-sleeve-pair" />
      <Use href="#tm-sleeve-pair" transform="translate(400 0) scale(-1 1)" />
      <Path
        d="M150 204L180 208L178 215L149 211ZM220 208L250 204L251 211L222 215ZM221 176L244 173L244 176L221 179Z"
        fill="url(#tm-lapel)"
        stroke={c.low}
        strokeWidth={0.8}
      />
      <Use href="#tm-cut" fill="url(#tm-linen)" opacity={0.69} />
      <Use href="#tm-outline" stroke={c.low} opacity={0.65} />
      <Circle
        cx={199.5}
        cy={207}
        r={3.7}
        fill="url(#tm-button)"
        stroke={c.low}
        strokeWidth={0.7}
      />
      <Path
        d="M198 206L200 208M200 206L198 208"
        stroke="#ebcfaf"
        strokeWidth={0.65}
      />
    </G>
  );
});

// Biểu tượng SVG tự vẽ cho thanh điều khiển
const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true };

export const PlayIcon = () => <svg {...base}><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>;
export const PauseIcon = () => <svg {...base}><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>;
export const VolumeIcon = () => <svg {...base}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
export const MuteIcon = () => <svg {...base}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z" /><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
const Circle = ({ back }) => (
  <>
    <path d={back ? 'M12 4a8 8 0 1 1-7.5 5.2' : 'M12 4a8 8 0 1 0 7.5 5.2'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d={back ? 'M12 1.5v5l-3.5-2.5z' : 'M12 1.5v5l3.5-2.5z'} />
    <text x="12" y="15.5" textAnchor="middle" fontSize="7" fontWeight="700" fontFamily="sans-serif">10</text>
  </>
);
export const Back10Icon = () => <svg {...base}><Circle back /></svg>;
export const Forward10Icon = () => <svg {...base}><Circle /></svg>;
export const NextIcon = () => <svg {...base}><path d="M6 5.5v13a1 1 0 0 0 1.5.86l8.5-6.5a1 1 0 0 0 0-1.72L7.5 4.64A1 1 0 0 0 6 5.5z" /><rect x="16.5" y="5" width="2.5" height="14" rx="1" /></svg>;
export const GearIcon = () => <svg {...base}><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm8.4 4.6l1.6 1.2-2 3.4-1.9-.7a7.5 7.5 0 0 1-1.7 1l-.3 2H10l-.3-2a7.5 7.5 0 0 1-1.7-1l-1.9.7-2-3.4 1.6-1.2a7.6 7.6 0 0 1 0-2.2L4.1 9.7l2-3.4 1.9.7a7.5 7.5 0 0 1 1.7-1l.3-2h4l.3 2a7.5 7.5 0 0 1 1.7 1l1.9-.7 2 3.4-1.6 1.2a7.6 7.6 0 0 1 0 2.2z" fillRule="evenodd" /></svg>;
export const PipIcon = () => <svg {...base}><rect x="2.5" y="4.5" width="19" height="15" rx="2" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="12" y="11.5" width="7" height="5.5" rx="1" /></svg>;
export const FullscreenIcon = () => <svg {...base} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" /></svg>;
export const ExitFullscreenIcon = () => <svg {...base} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" /></svg>;

import { useTheme } from '../../hooks/useTheme';
import '../ui/ThemeToggle.css';

interface Props {
  labelToLight: string;
  labelToDark: string;
}

export default function ThemeToggleIsland({ labelToLight, labelToDark }: Props) {
  const { theme, toggle } = useTheme();
  const label = theme === 'dark' ? labelToLight : labelToDark;

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
      <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
    </button>
  );
}

import { IconDeviceDesktop, IconMoon, IconSun, type Icon } from '@tabler/icons-react';
import { useTheme, type ThemeChoice } from '../theme';

const OPTIONS: { value: ThemeChoice; label: string; icon: Icon }[] = [
  { value: 'system', label: 'System theme', icon: IconDeviceDesktop },
  { value: 'light', label: 'Light theme', icon: IconSun },
  { value: 'dark', label: 'Dark theme', icon: IconMoon },
];

export function ThemeSwitch() {
  const [choice, setChoice] = useTheme();

  return (
    <div className="theme-switch" role="group" aria-label="Theme">
      {OPTIONS.map(({ value, label, icon: OptionIcon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          aria-pressed={choice === value}
          title={label}
          onClick={() => setChoice(value)}
        >
          <OptionIcon size={15} aria-hidden />
        </button>
      ))}
    </div>
  );
}

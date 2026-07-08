import React from 'react';

/**
 * Reusable Elevated Button styled with shadow transitions,
 * hover brightness shifts, and scale-shrinking micro-interactions.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Text or label of the button.
 * @param {() => void} [props.onClick] - Click handler.
 * @param {string} [props.variant] - Button color theme: 'primary' | 'success' | 'error' | 'warning' | 'neutral' | 'ghost'.
 * @param {string} [props.icon] - Material icon name (optional).
 * @param {string} [props.shortcut] - Keyboard shortcut key to display (optional).
 * @param {boolean} [props.disabled] - Disabled state.
 * @param {string} [props.className] - Additional Tailwind classes.
 * @param {string} [props.type] - HTML button type attribute.
 */
export default function ElevatedButton({
  children,
  onClick,
  variant = 'primary',
  icon,
  shortcut,
  disabled = false,
  className = '',
  type = 'button',
}) {
  // Styles for different variants mapping to design specifications
  const baseStyle = "inline-flex items-center justify-center gap-2 font-label-caps text-xs tracking-wider rounded-full h-11 px-5 font-semibold transition-all duration-200 select-none outline-none active:scale-[0.96] disabled:opacity-50 disabled:pointer-events-none";
  
  let variantStyle = "";
  
  switch (variant) {
    case 'primary':
      variantStyle = "bg-primary text-on-primary shadow-lg shadow-primary/10 hover:bg-primary-container hover:shadow-primary-container/20";
      break;
    case 'success':
      variantStyle = "bg-secondary text-on-primary shadow-lg shadow-secondary/15 hover:brightness-110";
      break;
    case 'error':
      variantStyle = "bg-error-container text-on-error-container hover:bg-error hover:text-white shadow-sm";
      break;
    case 'warning':
      variantStyle = "bg-surface-variant text-tertiary-container hover:bg-tertiary-fixed-dim hover:text-on-tertiary-fixed shadow-sm";
      break;
    case 'neutral':
      variantStyle = "bg-surface-container-high text-on-surface hover:bg-surface-container-highest shadow-sm border border-outline-variant/30";
      break;
    case 'ghost':
      variantStyle = "bg-transparent text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface";
      break;
    default:
      variantStyle = "bg-primary text-on-primary";
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${variantStyle} ${className}`}
    >
      {icon && (
        <span className="material-symbols-outlined text-[18px] leading-none">
          {icon}
        </span>
      )}
      
      <span>{children}</span>
      
      {shortcut && (
        <span className={`keyboard-badge transition-colors duration-200 ml-1.5 ${
          variant === 'primary' || variant === 'success' || (variant === 'error' && className.includes('bg-error'))
            ? 'bg-white/20 text-white' 
            : 'bg-black/5 text-on-surface-variant'
        }`}>
          {shortcut}
        </span>
      )}
    </button>
  );
}

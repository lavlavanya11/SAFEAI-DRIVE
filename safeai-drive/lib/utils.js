import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const playSound = (soundType) => {
  if (typeof window === 'undefined') return;
  
  const sounds = {
    success: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj',
    alert: 'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUoGAACBhYqFbF1fdJivrJBhNjVgodDbq',
    click: 'data:audio/wav;base64,UklGRh9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSoGAACBhYqFbF1fdJivrJBhNjVgodDbq'
  };

  try {
    const audio = new Audio(sounds[soundType] || sounds.click);
    audio.volume = 0.3;
    audio.play().catch(() => {}); // Ignore errors
  } catch (e) {
    // Ignore audio errors
  }
};

export const vibrate = (pattern = [100]) => {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(pattern);
  }
};

export const formatSpeed = (speed) => {
  return Math.round(speed * 10) / 10;
};

export const getSpeedColor = (speed, limit) => {
  const ratio = speed / limit;
  if (ratio <= 0.8) return '#10B981'; // Green
  if (ratio <= 1.0) return '#F59E0B'; // Yellow
  return '#EF4444'; // Red
};

export const generateGradient = (colors) => {
  return `linear-gradient(135deg, ${colors.join(', ')})`;
};

export const createParticle = (container, options = {}) => {
  if (typeof window === 'undefined') return;
  
  const particle = document.createElement('div');
  particle.className = 'absolute w-1 h-1 rounded-full pointer-events-none';
  particle.style.background = options.color || '#3B82F6';
  particle.style.left = (options.x || 0) + 'px';
  particle.style.top = (options.y || 0) + 'px';
  
  container.appendChild(particle);
  
  // Animate particle
  const animation = particle.animate([
    { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { 
      transform: `translate(${(Math.random() - 0.5) * 200}px, ${-Math.random() * 100}px) scale(0)`, 
      opacity: 0 
    }
  ], {
    duration: 1000,
    easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  });
  
  animation.onfinish = () => particle.remove();
};

# CyberpunkButton Component

Futuristic button component with neon glow effects and cyberpunk aesthetic for interactive actions.

---

## Purpose & Overview
The CyberpunkButton provides a visually striking, accessible button component that fits the cyberpunk/futuristic theme of the LitLinkX application. It features:

- **Neon glow effects** with customizable colors
- **Smooth hover animations** and state transitions  
- **Full accessibility support** with proper ARIA attributes
- **Multiple variants** for different use cases
- **Responsive design** that works across all device sizes

Perfect for primary actions, form submissions, and interactive elements that need to stand out while maintaining the app's futuristic aesthetic.

---

## API Reference

### Props/Parameters

| Prop Name | Type | Default | Required | Description |
|-----------|------|---------|----------|-------------|
| `variant` | `'primary' \| 'secondary' \| 'outline'` | `'primary'` | ❌ | Button visual style variant |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | ❌ | Button size |
| `glowColor` | `'blue' \| 'pink' \| 'purple' \| 'orange'` | `'blue'` | ❌ | Neon glow color theme |
| `disabled` | `boolean` | `false` | ❌ | Whether button is disabled |
| `loading` | `boolean` | `false` | ❌ | Shows loading spinner |
| `fullWidth` | `boolean` | `false` | ❌ | Button takes full width of container |
| `children` | `ReactNode` | `undefined` | ✅ | Button content (text, icons, etc.) |
| `onClick` | `(event: MouseEvent) => void` | `undefined` | ❌ | Click event handler |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | ❌ | HTML button type |
| `ariaLabel` | `string` | `undefined` | ❌ | Accessible label when content isn't descriptive |

### Type Definitions
```typescript
interface CyberpunkButtonProps {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  glowColor?: 'blue' | 'pink' | 'purple' | 'orange';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  className?: string;
}
```

---

## Usage Examples

### Basic Usage
```tsx
import { CyberpunkButton } from './components/CyberpunkButton';

function App() {
  return (
    <CyberpunkButton onClick={() => console.log('Clicked!')}>
      Join the Revolution
    </CyberpunkButton>
  );
}
```

### Different Variants
```tsx
import { CyberpunkButton } from './components/CyberpunkButton';

function ButtonShowcase() {
  return (
    <div className="space-y-4">
      {/* Primary - Solid gradient background */}
      <CyberpunkButton variant="primary" glowColor="blue">
        Primary Action
      </CyberpunkButton>

      {/* Secondary - Subtle background */}
      <CyberpunkButton variant="secondary" glowColor="pink">
        Secondary Action  
      </CyberpunkButton>

      {/* Outline - Transparent with border */}
      <CyberpunkButton variant="outline" glowColor="purple">
        Outline Action
      </CyberpunkButton>
    </div>
  );
}
```

### Form Integration
```tsx
import { CyberpunkButton } from './components/CyberpunkButton';

function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    
    try {
      await submitForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="email" placeholder="Enter your email" />
      
      <CyberpunkButton
        type="submit"
        loading={isSubmitting}
        disabled={isSubmitting}
        fullWidth
        glowColor="orange"
      >
        {isSubmitting ? 'Sending...' : 'Send Message'}
      </CyberpunkButton>
    </form>
  );
}
```

### With Icons and Complex Content
```tsx
import { Send, ArrowRight } from 'lucide-react';
import { CyberpunkButton } from './components/CyberpunkButton';

function ComplexButtons() {
  return (
    <div className="flex gap-4">
      <CyberpunkButton variant="primary" size="lg">
        <Send className="w-5 h-5 mr-2" />
        Launch Mission
      </CyberpunkButton>

      <CyberpunkButton variant="outline" size="sm">
        Continue
        <ArrowRight className="w-4 h-4 ml-2" />
      </CyberpunkButton>
    </div>
  );
}
```

---

## Styling & Theming

### CSS Classes
- `.cyberpunk-button` - Base button styles
- `.cyberpunk-button--primary` - Primary variant styles
- `.cyberpunk-button--secondary` - Secondary variant styles  
- `.cyberpunk-button--outline` - Outline variant styles
- `.cyberpunk-button--sm` - Small size modifier
- `.cyberpunk-button--md` - Medium size modifier
- `.cyberpunk-button--lg` - Large size modifier
- `.cyberpunk-button--loading` - Loading state styles
- `.cyberpunk-button--disabled` - Disabled state styles

### CSS Custom Properties
```css
.cyberpunk-button {
  --cyberpunk-primary-from: #FF0080;
  --cyberpunk-primary-to: #8B5CF6;
  --cyberpunk-glow-color: #00D4FF;
  --cyberpunk-glow-intensity: 0.3;
  --cyberpunk-transition-speed: 0.3s;
  --cyberpunk-border-radius: 0.5rem;
}

/* Color variants */
.cyberpunk-button--glow-blue {
  --cyberpunk-glow-color: #00D4FF;
}

.cyberpunk-button--glow-pink {
  --cyberpunk-glow-color: #FF0080;
}

.cyberpunk-button--glow-purple {
  --cyberpunk-glow-color: #8B5CF6;
}

.cyberpunk-button--glow-orange {
  --cyberpunk-glow-color: #FF6B00;
}
```

### Theme Integration
```tsx
// Custom glow color
<CyberpunkButton 
  style={{'--cyberpunk-glow-color': '#00FF94'} as React.CSSProperties}
  glowColor="blue"
>
  Custom Glow
</CyberpunkButton>
```

---

## Accessibility

### WCAG Compliance
- **Level AA** - 4.5:1 contrast ratio maintained in all variants
- **Level AA** - Minimum 44px touch target size on mobile
- **Keyboard Navigation** - Full keyboard support with visible focus indicators
- **Screen Reader Support** - Proper button semantics and loading state announcements

### ARIA Attributes
```tsx
// Automatic ARIA attributes added by component:
<button
  className="cyberpunk-button"
  aria-disabled={disabled}
  aria-label={ariaLabel || undefined}
  aria-describedby={loading ? 'loading-text' : undefined}
>
  {loading && <span id="loading-text" className="sr-only">Loading, please wait</span>}
  {children}
</button>
```

### Keyboard Support
| Key | Action |
|-----|--------|
| `Enter` | Activates the button |
| `Space` | Activates the button |
| `Tab` | Moves focus to button |

### Focus Management
- Clear focus indicator with neon glow enhancement
- Focus visible on keyboard navigation but not mouse clicks
- Disabled buttons cannot receive focus

---

## Browser Support

| Browser | Version | Status | Notes |
|---------|---------|--------|-------|
| Chrome | 90+ | ✅ Full | All animations and effects supported |
| Firefox | 88+ | ✅ Full | Backdrop-filter fallback included |
| Safari | 14+ | ✅ Full | All features supported |
| Edge | 90+ | ✅ Full | All features supported |
| iOS Safari | 14+ | ✅ Full | Touch interactions optimized |

---

## Performance Considerations

### Optimization Features
- **CSS-based animations** - Hardware accelerated transitions
- **Minimal re-renders** - Memoized with React.memo
- **Bundle size** - ~1.2KB gzipped
- **Lazy glow effects** - Conditional rendering of expensive effects

### Performance Tips
```tsx
// Use React.memo for lists of buttons
const MemoizedButton = React.memo(CyberpunkButton);

// Avoid inline functions in render loops
const handleClick = useCallback(() => {
  // Handle click
}, [dependencies]);

<CyberpunkButton onClick={handleClick}>
  Optimized Button
</CyberpunkButton>
```

---

## Testing

### Unit Tests
```tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { CyberpunkButton } from './CyberpunkButton';

describe('CyberpunkButton', () => {
  test('renders children content', () => {
    render(<CyberpunkButton>Test Button</CyberpunkButton>);
    expect(screen.getByRole('button')).toHaveTextContent('Test Button');
  });

  test('handles click events', () => {
    const mockClick = jest.fn();
    render(<CyberpunkButton onClick={mockClick}>Click Me</CyberpunkButton>);
    
    fireEvent.click(screen.getByRole('button'));
    expect(mockClick).toHaveBeenCalledTimes(1);
  });

  test('shows loading state', () => {
    render(<CyberpunkButton loading>Loading</CyberpunkButton>);
    expect(screen.getByText('Loading, please wait')).toBeInTheDocument();
  });

  test('respects disabled state', () => {
    render(<CyberpunkButton disabled>Disabled</CyberpunkButton>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### Visual Regression Tests
```tsx
// Using Storybook + Chromatic
export default {
  title: 'Components/CyberpunkButton',
  component: CyberpunkButton,
} as Meta;

export const AllVariants = () => (
  <div className="space-y-4 p-8 bg-black">
    <CyberpunkButton variant="primary">Primary</CyberpunkButton>
    <CyberpunkButton variant="secondary">Secondary</CyberpunkButton>
    <CyberpunkButton variant="outline">Outline</CyberpunkButton>
  </div>
);

export const AllStates = () => (
  <div className="flex gap-4 p-8 bg-black">
    <CyberpunkButton>Normal</CyberpunkButton>
    <CyberpunkButton loading>Loading</CyberpunkButton>
    <CyberpunkButton disabled>Disabled</CyberpunkButton>
  </div>
);
```

---

## Edge Cases & Error Handling

### Common Edge Cases
1. **Long Text Content**: Automatically wraps and adjusts button height
   ```tsx
   <CyberpunkButton>
     This is a very long button text that should wrap properly
   </CyberpunkButton>
   ```

2. **Empty Content**: Shows minimum size button if no children provided
   ```tsx
   <CyberpunkButton ariaLabel="Close dialog" />
   ```

3. **Rapid Clicks**: Debounced to prevent multiple rapid submissions
   ```tsx
   <CyberpunkButton onClick={debouncedSubmit} loading={isSubmitting}>
     Submit Form
   </CyberpunkButton>
   ```

4. **Network Failures**: Loading state persists until manual reset
   ```tsx
   const [loading, setLoading] = useState(false);
   
   const handleAction = async () => {
     setLoading(true);
     try {
       await apiCall();
     } catch (error) {
       // Handle error
     } finally {
       setLoading(false); // Always reset loading state
     }
   };
   ```

### Error Boundaries
```tsx
// Component includes built-in error recovery
<ErrorBoundary fallback={<div>Button failed to load</div>}>
  <CyberpunkButton onClick={riskyAction}>
    Risky Action
  </CyberpunkButton>
</ErrorBoundary>
```

---

## Migration Guide

### From CSS Classes to Component
```tsx
// Before: Using CSS classes directly
<button className="cyberpunk-btn">Old Button</button>

// After: Using CyberpunkButton component
<CyberpunkButton variant="primary">New Button</CyberpunkButton>
```

### Breaking Changes
- v2.0.0: `color` prop renamed to `glowColor`
- v2.0.0: `isLoading` prop renamed to `loading`
- v2.0.0: Default variant changed from `'secondary'` to `'primary'`

---

## Related Components
- [CyberpunkInput](./cyberpunk-input.md) - Form input with matching style
- [CyberpunkCard](./cyberpunk-card.md) - Container component
- [LoadingSpinner](./loading-spinner.md) - Used internally for loading states

---

## Contributing
- Component source: `src/components/CyberpunkButton/`
- Tests: `src/components/CyberpunkButton/__tests__/`
- Stories: `src/components/CyberpunkButton/CyberpunkButton.stories.tsx`

### Development Commands
```bash
# Run component in Storybook
npm run storybook

# Run component tests
npm run test CyberpunkButton

# Build component
npm run build:component CyberpunkButton
```
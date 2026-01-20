# Radix UI Components - Usage Guide

This project now uses Radix UI primitives for accessible, unstyled UI components. All components are styled with Tailwind CSS.

## Available Components

### Core Form Components

#### Input
```jsx
import { Input } from '../components/ui';

<Input
  type="text"
  placeholder="Enter text..."
  value={value}
  onChange={handleChange}
  error={error} // Shows red border if truthy
/>
```

#### Textarea
```jsx
import { Textarea } from '../components/ui';

<Textarea
  rows={4}
  placeholder="Enter description..."
  value={value}
  onChange={handleChange}
  error={error}
/>
```

#### Button
```jsx
import { Button } from '../components/ui';

<Button
  variant="primary" // primary, secondary, outline, ghost, danger
  size="md" // sm, md, lg
  isLoading={loading}
  onClick={handleClick}
>
  Click Me
</Button>
```

#### Select
```jsx
import { Select } from '../components/ui';

<Select
  value={selectedValue}
  onValueChange={setSelectedValue}
  options={[
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' }
  ]}
  placeholder="Select an option"
  error={error}
/>
```

#### Switch (Checkbox replacement)
```jsx
import { Switch } from '../components/ui';

<Switch
  checked={isEnabled}
  onCheckedChange={setIsEnabled}
/>
```

### Dialog & Popups

#### ConfirmDialog (AlertDialog)
```jsx
import ConfirmDialog from '../components/common/ConfirmDialog';

<ConfirmDialog
  open={isOpen}
  onOpenChange={setIsOpen}
  title="Confirm Action"
  message="Are you sure you want to proceed?"
  confirmText="Yes, proceed"
  cancelText="Cancel"
  confirmVariant="danger" // or "primary"
  onConfirm={handleConfirm}
  loading={isProcessing}
/>
```

#### Toast
Uses Radix UI Toast with ToastProvider wrapper:
```jsx
import ToastContainer from '../components/common/ToastContainer';
import { useToast } from '../hooks/useToast';

const { toasts, success, error, removeToast } = useToast();

<ToastContainer toasts={toasts} removeToast={removeToast} />

// Trigger toast
success('Operation successful!');
error('Something went wrong');
```

### Advanced Components

#### Accordion
```jsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../components/ui';

<Accordion type="single" collapsible>
  <AccordionItem value="item-1">
    <AccordionTrigger>Section 1</AccordionTrigger>
    <AccordionContent>
      Content for section 1
    </AccordionContent>
  </AccordionItem>
  <AccordionItem value="item-2">
    <AccordionTrigger>Section 2</AccordionTrigger>
    <AccordionContent>
      Content for section 2
    </AccordionContent>
  </AccordionItem>
</Accordion>
```

#### Tabs
```jsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui';

<Tabs defaultValue="tab1">
  <TabsList>
    <TabsTrigger value="tab1">Tab 1</TabsTrigger>
    <TabsTrigger value="tab2">Tab 2</TabsTrigger>
  </TabsList>
  <TabsContent value="tab1">
    Content for tab 1
  </TabsContent>
  <TabsContent value="tab2">
    Content for tab 2
  </TabsContent>
</Tabs>
```

#### Popover
```jsx
import { Popover, PopoverTrigger, PopoverContent } from '../components/ui';

<Popover>
  <PopoverTrigger asChild>
    <Button>Open Popover</Button>
  </PopoverTrigger>
  <PopoverContent>
    <p>Popover content goes here</p>
  </PopoverContent>
</Popover>
```

#### Tooltip
```jsx
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '../components/ui';

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger asChild>
      <Button>Hover me</Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>Helpful tooltip text</p>
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

## Key Benefits

1. **Accessibility**: All components follow WAI-ARIA patterns
2. **Keyboard Navigation**: Full keyboard support out of the box
3. **Focus Management**: Proper focus handling for modals, dialogs, etc.
4. **Customizable**: Fully styled with Tailwind CSS
5. **Composable**: Build complex UIs from primitive components

## Migration Notes

### Form Elements
- Replace `<input>` with `<Input>`
- Replace `<textarea>` with `<Textarea>`
- Replace `<select>` with `<Select>` (requires options array)
- Replace checkboxes with `<Switch>` for toggles

### Dialogs
- `ConfirmDialog` now uses `open` and `onOpenChange` instead of direct visibility
- Must provide both props for controlled behavior

### Toast
- Toasts are now managed through `ToastProvider`
- Use `ToastContainer` component in your layout

## Installed Packages

```json
{
  "@radix-ui/react-accordion": "^1.2.2",
  "@radix-ui/react-alert-dialog": "^1.1.15",
  "@radix-ui/react-popover": "^1.1.15",
  "@radix-ui/react-select": "^2.2.6",
  "@radix-ui/react-separator": "^1.1.1",
  "@radix-ui/react-switch": "^1.1.2",
  "@radix-ui/react-tabs": "^1.1.13",
  "@radix-ui/react-toast": "^1.2.15",
  "@radix-ui/react-tooltip": "^1.1.8"
}
```

## Additional Resources

- [Radix UI Documentation](https://www.radix-ui.com/primitives)
- [Radix UI Themes](https://www.radix-ui.com/themes)
- [Accessibility Guide](https://www.radix-ui.com/primitives/docs/overview/accessibility)

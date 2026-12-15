import { Boxes, ClipboardList, Factory, LayoutGrid } from 'lucide-react';

// Lucide icons by manifest name; listed explicitly so only these are bundled
const ICONS = { 'clipboard-list': ClipboardList, boxes: Boxes, factory: Factory };

export const Icon = ({ name, size = 24 }) => {
  const Component = ICONS[name] ?? LayoutGrid;
  return <Component size={size} aria-hidden="true" />;
};

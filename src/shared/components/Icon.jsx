import { Boxes, ClipboardList, Factory, Languages, LayoutGrid, User } from 'lucide-react';

// Lucide icons by name (also used in manifests); listed explicitly so only these are bundled
const ICONS = { 'clipboard-list': ClipboardList, boxes: Boxes, factory: Factory, languages: Languages, user: User };

export const Icon = ({ name, size = 24 }) => {
  const Component = ICONS[name] ?? LayoutGrid;
  return <Component size={size} aria-hidden="true" />;
};

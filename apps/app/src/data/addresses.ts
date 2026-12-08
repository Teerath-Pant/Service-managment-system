// The shape every address card uses. Saved addresses come from the server (@/lib/addresses).
import type { ImageSourcePropType } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import type { ServerAddress } from '@/lib/addresses';

export type Address = {
  id: string;
  label: string;
  street: string;
  detail: string;
  icon: LucideIcon;
  image?: ImageSourcePropType;
  /** The full server record, for the edit form. */
  raw?: ServerAddress;
};

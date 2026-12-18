// The shape every address card uses. Saved addresses come from the server (@/lib/addresses).
import type { LucideIcon } from 'lucide-react-native';

import type { ServerAddress } from '@/lib/user/addresses';

export type Address = {
  id: string;
  label: string;
  street: string;
  detail: string;
  icon: LucideIcon;
  /** The full server record, for the edit form. */
  raw?: ServerAddress;
  /** No franchise covers this pincode yet, so it can't be booked. */
  unserved?: boolean;
};

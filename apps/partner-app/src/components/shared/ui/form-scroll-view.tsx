import { createContext, useContext, useEffect, useRef, type ComponentRef } from 'react';
import { Keyboard, ScrollView, TextInput, type ScrollViewProps } from 'react-native';

/** Space kept between the focused field and the bottom edge of the list. */
const MARGIN = 28;

const FocusContext = createContext<(() => void) | null>(null);

/** Called by a field when it gains focus, so the form around it can scroll it fully into view. */
export const useFieldFocused = () => useContext(FocusContext);

/**
 * ScrollView for forms. When a field inside it is focused, and again once the keyboard is up,
 * it scrolls so the whole field sits MARGIN above the visible bottom. The platform alone stops
 * with the field touching the edge, so its border and the line below it get cut off.
 */
export function FormScrollView(props: ScrollViewProps) {
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  // True while the focused field is one of ours (another form may be mounted behind a sheet).
  const ours = useRef(false);

  const reveal = (delay: number) =>
    setTimeout(() => {
      const scroll = ref.current;
      const input = TextInput.State.currentlyFocusedInput();
      const node = scroll?.getNativeScrollRef();
      const inner = scroll?.getInnerViewRef();
      if (!scroll || !input || !node || !inner) return;
      node.measureInWindow((_x, top, _w, height) =>
        input.measureInWindow((_ix, inputTop, _iw, inputHeight) => {
          // Already clear of the bottom edge: leave the list where it is.
          if (inputTop + inputHeight + MARGIN <= top + height) return;
          input.measureLayout(inner, (_cx, y, _cw, h) => scroll.scrollTo({ y: y + h + MARGIN - height, animated: true }));
        }),
      );
    }, delay);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => {
      if (ours.current) reveal(60);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      ours.current = false;
    });
    return () => {
      show.remove();
      hide.remove();
    };
  });

  const focused = () => {
    ours.current = true;
    reveal(150);
  };

  return (
    <FocusContext value={focused}>
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} {...props} ref={ref} />
    </FocusContext>
  );
}

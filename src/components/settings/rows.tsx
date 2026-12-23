import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Toggle } from '../Toggle';
import { useUI } from '../ui';
import { WardrobeIcon } from '../WardrobeIcon';

/** Rows on one card. Each draws its own top line and the card hides the first, so any may be absent. */
export function RowGroup({ children }: { children: React.ReactNode }) {
  const { palette: p } = useUI();
  return (
    <View
      style={{ backgroundColor: p.white, borderRadius: 22, overflow: 'hidden' }}
    >
      <View style={{ marginTop: -1 }}>{children}</View>
    </View>
  );
}

function useRowStyle() {
  const { palette: p } = useUI();
  return {
    minHeight: 56,
    paddingHorizontal: 18,
    paddingVertical: 10,
    gap: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: p.wash,
  } as const;
}

type RowProps = {
  title: string;
  /** What is chosen now, so most visits end without opening anything. */
  value?: string;
  danger?: boolean;
  disabled?: boolean;
  /** Set when the row opens in place instead of going somewhere. */
  expanded?: boolean;
  /** A plain action has nothing to open and shows no arrow. */
  action?: boolean;
  onPress?: () => void;
};

export function Row({
  title,
  value,
  danger,
  disabled,
  expanded,
  action,
  onPress,
}: RowProps) {
  const { palette: p } = useUI();
  const style = useRowStyle();
  const content = (
    <>
      <Text style={{ flex: 1, color: danger ? p.rust : p.ink, fontSize: 16 }}>
        {title}
      </Text>
      {!!value && (
        <Text
          style={{
            flexShrink: 1,
            maxWidth: '55%',
            textAlign: 'right',
            color: p.muted,
            fontSize: 14,
          }}
        >
          {value}
        </Text>
      )}
      {!!onPress && !action && (
        <View
          style={{
            transform: [
              {
                rotate:
                  expanded === undefined
                    ? '0deg'
                    : expanded
                      ? '-90deg'
                      : '90deg',
              },
            ],
          }}
        >
          <WardrobeIcon name="next" size={16} color={p.muted} />
        </View>
      )}
    </>
  );
  if (!onPress) return <View style={style}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, value].filter(Boolean).join(', ')}
      accessibilityState={{ disabled, expanded }}
      aria-expanded={expanded}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [style, { opacity: pressed ? 0.6 : 1 }]}
    >
      {content}
    </Pressable>
  );
}

/** A row whose options or details open under it. */
export function ExpandRow({
  children,
  ...row
}: Omit<RowProps, 'onPress' | 'expanded' | 'action'> & {
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View>
      <Row {...row} expanded={open} onPress={() => setOpen(!open)} />
      {open && (
        <View
          style={{
            paddingLeft: 18,
            paddingRight: 8,
            paddingBottom: 18,
            paddingTop: 2,
            gap: 12,
          }}
        >
          {children(() => setOpen(false))}
        </View>
      )}
    </View>
  );
}

export function ToggleRow({
  title,
  note,
  label = title,
  value,
  disabled,
  onChange,
}: {
  title: string;
  note?: string;
  /** For a screen reader, when the title alone does not say what is switched. */
  label?: string;
  value: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  const { palette: p } = useUI();
  return (
    <View style={useRowStyle()}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: p.ink, fontSize: 16 }}>{title}</Text>
        {!!note && <Note>{note}</Note>}
      </View>
      {/* The switch pins itself to the top of a row; its own box lets it sit in the middle. */}
      <View>
        <Toggle
          label={label}
          value={value}
          disabled={disabled}
          onChange={onChange}
        />
      </View>
    </View>
  );
}

export function Note({ children }: { children: React.ReactNode }) {
  const { palette: p } = useUI();
  return (
    <Text
      accessibilityLiveRegion="polite"
      style={{ color: p.muted, fontSize: 13, lineHeight: 19 }}
    >
      {children}
    </Text>
  );
}

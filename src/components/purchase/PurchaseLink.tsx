import React, { useState } from 'react';
import { Linking, Pressable, Text, TextInput, View } from 'react-native';
import { useCopy } from '../../i18n';
import { Button, useUI } from '../ui';
import { purchaseLinkUrl } from './purchaseLinkUrl';

/** An optional reference only: entering or saving it never reads the store. */
export function PurchaseLink({
  link,
  onChange,
}: {
  link?: string;
  onChange: (url: string | undefined) => void;
}) {
  const c = useCopy().purchase;
  const { palette: p, s } = useUI();
  const [expanded, setExpanded] = useState(false);
  const [value, setValue] = useState(link ?? '');
  const [invalid, setInvalid] = useState(false);
  const parsed = link && purchaseLinkUrl(link);
  function close() {
    setExpanded(false);
    setInvalid(false);
  }
  function save() {
    const next = purchaseLinkUrl(value);
    if (!next) return setInvalid(true);
    onChange(next.href);
    close();
  }
  return (
    <View style={{ gap: 10 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => {
          setValue(link ?? '');
          setInvalid(false);
          setExpanded(!expanded);
        }}
        style={{ minHeight: 44, justifyContent: 'center' }}
      >
        <Text style={{ color: p.muted, fontSize: 14 }}>
          {parsed ? c.editStoreLink(parsed.hostname) : c.addStoreLink}
        </Text>
      </Pressable>
      {expanded && (
        <View style={{ gap: 10 }}>
          <TextInput
            accessibilityLabel={c.storeLink}
            value={value}
            onChangeText={(text) => {
              setValue(text);
              setInvalid(false);
            }}
            placeholder="https://"
            placeholderTextColor={p.muted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="done"
            onSubmitEditing={save}
            style={{
              minHeight: 48,
              borderWidth: 1,
              borderColor: p.line,
              borderRadius: 12,
              padding: 12,
              color: p.ink,
              backgroundColor: p.paper,
            }}
          />
          <Text
            accessibilityRole={invalid ? 'alert' : undefined}
            style={s.subtitle}
          >
            {invalid ? c.invalidStoreLink : c.storeLinkPrivacy}
          </Text>
          <Button small label={c.saveStoreLink} onPress={save} />
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-around',
              gap: 12,
            }}
          >
            <LinkAction label={c.cancelStoreLink} onPress={close} />
            {link && (
              <LinkAction
                label={c.removeStoreLink}
                onPress={() => {
                  onChange(undefined);
                  close();
                }}
              />
            )}
          </View>
        </View>
      )}
    </View>
  );
}

/** Opens the exact validated URL only after an explicit tap. */
export function StoreLink({ link, label }: { link: string; label?: string }) {
  const c = useCopy().purchase;
  const { s } = useUI();
  const [failed, setFailed] = useState(false);
  const [opening, setOpening] = useState(false);
  const parsed = purchaseLinkUrl(link);
  if (!parsed) return null;
  async function open() {
    if (opening || !parsed) return;
    setFailed(false);
    setOpening(true);
    try {
      await Linking.openURL(parsed.href);
    } catch {
      setFailed(true);
    } finally {
      setOpening(false);
    }
  }
  return (
    <View style={{ gap: 4 }}>
      <LinkAction
        label={label ?? c.openStoreLink(parsed.hostname)}
        onPress={() => void open()}
        disabled={opening}
      />
      {failed && (
        <Text accessibilityRole="alert" style={s.subtitle}>
          {c.storeLinkFailed}
        </Text>
      )}
    </View>
  );
}

function LinkAction({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { palette: p } = useUI();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 44,
        justifyContent: 'center',
        opacity: pressed || disabled ? 0.6 : 1,
      })}
    >
      <Text style={{ color: p.rust, fontSize: 14, flexShrink: 1 }}>
        {label}
      </Text>
    </Pressable>
  );
}

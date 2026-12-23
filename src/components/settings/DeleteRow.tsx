import React, { useState } from 'react';
import { View } from 'react-native';
import { useCopy } from '../../i18n';
import { Button } from '../ui';
import { ExpandRow, Note, Row } from './rows';

/** Says what goes and asks once; afterwards the row itself says it is gone. */
export function DeleteRow({
  title,
  warning,
  done,
  onDelete,
}: {
  title: string;
  warning: string;
  done: string;
  onDelete: () => Promise<unknown>;
}) {
  const t = useCopy();
  const c = t.settings;
  const [state, setState] = useState<'busy' | 'failed' | 'done'>();
  if (state === 'done') return <Row title={done} />;
  const busy = state === 'busy';
  return (
    <ExpandRow title={title} danger disabled={busy}>
      {(close) => (
        <>
          <Note>{state === 'failed' ? t.tryOn.deletionFailed : warning}</Note>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              small
              disabled={busy}
              label={c.erase}
              onPress={() => {
                setState('busy');
                onDelete().then(
                  () => setState('done'),
                  () => setState('failed'),
                );
              }}
            />
            <Button
              small
              secondary
              disabled={busy}
              label={c.deleteCancel}
              onPress={() => {
                setState(undefined);
                close();
              }}
            />
          </View>
        </>
      )}
    </ExpandRow>
  );
}

import { Alert } from 'react-native';

export interface ConfirmOptions {
  /** Підпис кнопки дії замість загального «Підтвердити» (напр. «Видалити»). */
  action?: string;
  /** Червона (destructive) кнопка дії — для незворотних дій. */
  destructive?: boolean;
  /** Заголовок діалогу (default: «Підтвердження»). */
  title?: string;
}

/** Підтвердження дії системним діалогом; закриття без вибору = «ні». */
export const confirmAction = (text: string, options: ConfirmOptions = {}) =>
  new Promise<boolean>((resolve) =>
    Alert.alert(
      options.title ?? 'Підтвердження',
      text,
      [
        { text: 'Скасувати', style: 'cancel', onPress: () => resolve(false) },
        {
          text: options.action ?? 'Підтвердити',
          style: options.destructive ? 'destructive' : 'default',
          onPress: () => resolve(true),
        },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    ),
  );

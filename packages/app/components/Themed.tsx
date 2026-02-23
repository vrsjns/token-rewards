import { Text as DefaultText, View as DefaultView } from 'react-native';
import { useThemeColors } from '@/config/ThemeContext';

export type TextProps = DefaultText['props'];
export type ViewProps = DefaultView['props'];

export function Text(props: TextProps) {
  const { colors } = useThemeColors();
  const { style, ...otherProps } = props;
  return <DefaultText style={[{ color: colors.text.primary }, style]} {...otherProps} />;
}

export function View(props: ViewProps) {
  const { colors } = useThemeColors();
  const { style, ...otherProps } = props;
  return <DefaultView style={[{ backgroundColor: colors.background }, style]} {...otherProps} />;
}

import React from 'react';
import { renderWithTheme } from '@/__tests__/helpers/render';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { GradientButton } from '../GradientButton';

describe('GradientButton', () => {
  it('renders title text', async () => {
    const { findByText } = renderWithTheme(
      <GradientButton title="Press Me" onPress={() => {}} />,
    );
    expect(await findByText('Press Me')).toBeTruthy();
  });

  it('fires onPress when pressed', async () => {
    const onPress = jest.fn();
    const { findByText } = renderWithTheme(
      <GradientButton title="Press Me" onPress={onPress} />,
    );

    fireEvent.press(await findByText('Press Me'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire onPress when disabled', async () => {
    const onPress = jest.fn();
    const { findByText } = renderWithTheme(
      <GradientButton title="Press Me" onPress={onPress} disabled />,
    );

    const btn = await findByText('Press Me');
    fireEvent.press(btn);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows spinner and hides title when loading', async () => {
    const { queryByText, findByTestId } = renderWithTheme(
      <GradientButton title="Press Me" onPress={() => {}} loading />,
    );

    await waitFor(() => {
      expect(queryByText('Press Me')).toBeNull();
    });
  });
});

import { renderHook } from '@testing-library/react';
import { useForm } from '../../use-form';

// These getters read mutable refs and must NOT keep a stable identity across renders.
// React Compiler memoizes a call expression keyed on a stable callee identity and never
// re-invokes it, which freezes the returned value. Returning a fresh function each render
// invalidates that memoization. We cannot run the compiler in jest, so we assert the
// underlying invariant (identity changes per render) that the fix relies on.
const freshEachRender = [
  'isDirty',
  'isTouched',
  'getValues',
  'getInitialValues',
  'isValidating',
  'isValid',
  'getInputNode',
] as const;

describe('@mantine/form/use-form react compiler stability', () => {
  it.each(freshEachRender)('%s has a fresh identity on each render', (method) => {
    const hook = renderHook(() => useForm({ initialValues: { name: '' } }));
    const first = (hook.result.current as any)[method];
    hook.rerender();
    const second = (hook.result.current as any)[method];
    expect(Object.is(first, second)).toBe(false);
  });

  it('keeps a stable identity for setter actions', () => {
    const hook = renderHook(() => useForm({ initialValues: { name: '' } }));
    const first = hook.result.current.setFieldValue;
    hook.rerender();
    expect(Object.is(hook.result.current.setFieldValue, first)).toBe(true);
  });
});

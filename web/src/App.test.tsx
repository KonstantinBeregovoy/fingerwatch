// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runChecks } from './all/runChecks';
import { deleteBehavior, sendBehavior } from './api/behavior';
import { App } from './App';
import { addOwnId, loadOwnIds, removeOwnIds } from './behavior/ownIds';
import { checkAllStorages, clearAllStorages } from './supercookies/storages';

vi.mock('./all/runChecks', () => ({ runChecks: vi.fn() }));
vi.mock('./api/behavior', () => ({
  sendBehavior: vi.fn(),
  deleteBehavior: vi.fn(),
}));
vi.mock('./supercookies/storages', () => ({
  checkAllStorages: vi.fn(),
  clearAllStorages: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(runChecks)
    .mockReset()
    .mockResolvedValue({ browser: null, network: null, supercookies: null });
  vi.mocked(checkAllStorages).mockReset().mockResolvedValue([]);
  vi.mocked(clearAllStorages).mockReset().mockResolvedValue([]);
  vi.mocked(sendBehavior).mockReset();
  vi.mocked(deleteBehavior).mockReset().mockResolvedValue([]);
  // jsdom may not have the methods of a modal window.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  render(<App />);
});

afterEach(() => {
  cleanup();
  removeOwnIds(loadOwnIds());
});

const openTab = (name: string) =>
  fireEvent.click(screen.getByRole('tab', { name }));

/** Presses a button of the open tab and waits until everything settles. */
const press = (name: string) =>
  act(async () => {
    fireEvent.click(
      within(screen.getByRole('tabpanel')).getByRole('button', { name }),
    );
  });

const isAsked = () => screen.queryByRole('dialog') !== null;
const hasTest = () =>
  screen.queryByRole('button', { name: 'Compare' }) !== null;

describe('Supercookies', () => {
  beforeEach(() => openTab('Supercookies'));

  it('saves nothing until the visitor agrees', async () => {
    await press('Run check');
    expect(isAsked()).toBe(true);
    expect(checkAllStorages).not.toHaveBeenCalled();

    await press('Cancel');
    expect(isAsked()).toBe(false);
    expect(checkAllStorages).not.toHaveBeenCalled();

    await press('Run check');
    await press('Agree and run');
    expect(checkAllStorages).toHaveBeenCalledTimes(1);
  });

  it('asks again after the ID is deleted', async () => {
    await press('Run check');
    await press('Agree and run');
    await press('Clear all');
    expect(clearAllStorages).toHaveBeenCalledTimes(1);

    await press('Run check');
    expect(isAsked()).toBe(true);
    expect(checkAllStorages).toHaveBeenCalledTimes(1);
  });
});

describe('Behavior', () => {
  beforeEach(() => openTab('Behavior'));

  it('measures nothing until the visitor agrees', async () => {
    await press('Run check');
    expect(isAsked()).toBe(true);
    expect(hasTest()).toBe(false);

    await press('Cancel');
    expect(hasTest()).toBe(false);

    await press('Run check');
    await press('Agree and run');
    expect(hasTest()).toBe(true);
    expect(sendBehavior).not.toHaveBeenCalled();
  });

  it('deletes the tries, says so and asks again', async () => {
    act(() => addOwnId('a'));
    await press('Run check');
    await press('Agree and run');

    await press('Delete my data');
    expect(deleteBehavior).toHaveBeenCalledWith(['a']);
    expect(loadOwnIds()).toEqual([]);
    expect(screen.getAllByText(/Your data is deleted/)).not.toHaveLength(0);
    expect(hasTest()).toBe(false);

    await press('Run check');
    expect(isAsked()).toBe(true);
  });

  it('does not say that the data is deleted if it is not', async () => {
    vi.mocked(deleteBehavior).mockResolvedValue(['a']);
    act(() => addOwnId('a'));

    await press('Delete my data');

    expect(screen.queryByText(/Your data is deleted/)).toBeNull();
    expect(
      screen.getAllByText(/Some data could not be deleted/),
    ).not.toHaveLength(0);
  });
});

describe('Check all', () => {
  beforeEach(() => openTab('Check all'));

  it('starts no check until the visitor agrees', async () => {
    await press('Run check');
    expect(isAsked()).toBe(true);
    await press('Cancel');
    expect(runChecks).not.toHaveBeenCalled();

    await press('Run check');
    await press('Agree and run');
    expect(runChecks).toHaveBeenCalledTimes(1);
    expect(sendBehavior).not.toHaveBeenCalled();
  });

  it('deletes everything and ends the consent on the other tabs', async () => {
    act(() => addOwnId('a'));
    openTab('Supercookies');
    await press('Run check');
    await press('Agree and run');

    openTab('Check all');
    await press('Delete my data');
    expect(clearAllStorages).toHaveBeenCalledTimes(1);
    expect(deleteBehavior).toHaveBeenCalledWith(['a']);

    openTab('Supercookies');
    await press('Run check');
    expect(isAsked()).toBe(true);
    expect(checkAllStorages).toHaveBeenCalledTimes(1);
  });
});

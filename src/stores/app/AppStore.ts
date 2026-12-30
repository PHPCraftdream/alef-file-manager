import { Carburetor, bind } from '@react-carburetor/core';
import { nativeWindow, type Unlisten, type WindowState } from '#src/native/window.ts';
import type { Part } from '#src/stores/folder/types.ts';
import type { AppState, Dialog, FolderMenu, Notice } from './types.ts';

/** Takes the name of the open project. */
function title(draft: AppState, project: string): void {
  draft.project = project;
}

/** Takes the state of the window. */
function frame(draft: AppState, state: WindowState): void {
  draft.window = state;
}

/** Takes a failure of the application. */
function broke(draft: AppState, error: string): void {
  draft.error = error;
}

/** Shows or takes away a notice. */
function tell(draft: AppState, notice: Notice | null): void {
  draft.notice = notice;
}

/** Starts or ends the typing of the path. */
function type(draft: AppState, editing: number | null): void {
  draft.editing = editing;
}

/** Names the filter that is to take the keys, or none. */
function aim(draft: AppState, filtering: AppState['filtering']): void {
  draft.filtering = filtering;
}

/** Shows one thing over the application: a menu, a dialog or neither. */
function cover(draft: AppState, menu: FolderMenu | null, dialog: Dialog | null): void {
  draft.menu = menu;
  draft.dialog = dialog;
}

/** What belongs to the window itself. */
export class AppStore extends Carburetor<AppState, { project: string }> {
  /** Starts quiet. */
  constructor() {
    super({
      window: null, error: '', notice: null, editing: null, filtering: null, project: '', menu: null,
      dialog: null,
    });
  }

  /** Shows a failure. */
  @bind
  fail(failure: unknown): void {
    this.update(broke, failure instanceof Error ? failure.message : String(failure));
  }

  /** Says that an action did not work out. */
  notify(key: Notice['key'], code: string): void {
    this.update(tell, { key, code });
  }

  /** Keeps the name of the open project. */
  remember(project: string): void {
    this.update(title, project);
  }

  /** Asks for the project of the file to be opened. */
  ask(file: string): void {
    this.emit('project', file);
  }

  /** Takes the notice away. */
  @bind
  dismiss(): void {
    this.update(tell, null);
  }

  /** Starts typing the path of a pane. */
  edit(pane: number): void {
    this.update(type, pane);
  }

  /** Stops typing the path. */
  @bind
  endEdit(): void {
    this.update(type, null);
  }

  /** Asks the filter of a list to take the keys. */
  askFilter(pane: number, part: Part): void {
    this.update(aim, { pane, part });
  }

  /** The filter took the keys. */
  endFilter(): void {
    this.update(aim, null);
  }

  /** Opens the menu of a folder. */
  openMenu(menu: FolderMenu): void {
    this.update(cover, menu, null);
  }

  /** Opens a dialog in place of the menu. */
  openDialog(dialog: Dialog): void {
    this.update(cover, null, dialog);
  }

  /** Takes away the menu and the dialog. */
  @bind
  uncover(): void {
    this.update(cover, null, null);
  }

  /** Follows the window until the returned function is called. */
  watchWindow(): Unlisten {
    const controller = new AbortController();
    let release: Unlisten | undefined;

    /** Keeps the release, or releases at once when nobody listens any more. */
    const keep = (unlisten: Unlisten): void => {
      if (controller.signal.aborted) unlisten();
      else release = unlisten;
    };

    /** A failure of a watch that is still wanted. */
    const failed = (failure: unknown): void => {
      if (!controller.signal.aborted) this.fail(failure);
    };
    void nativeWindow.watch(this.framed, controller.signal).then(keep).catch(failed);
    return () => {
      controller.abort();
      release?.();
    };
  }

  /** The window changed. */
  @bind
  private framed(state: WindowState): void {
    this.update(frame, state);
  }
}

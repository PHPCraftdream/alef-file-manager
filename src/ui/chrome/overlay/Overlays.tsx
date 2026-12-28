import { appToken } from '#src/stores/app/appToken.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { NewFolderDialog } from './NewFolderDialog.tsx';
import { PropertiesDialog } from './PropertiesDialog.tsx';
import { SaveProjectDialog } from './SaveProjectDialog.tsx';
import { SegmentMenu } from './SegmentMenu.tsx';

/** What lies over the application: the menu of a folder or one of the dialogs. */
export class Overlays extends AppComponent {
  /** Draws the one that is open. */
  render() {
    const { menu, dialog } = this.useCarburetor(this.resolve(appToken));
    if (menu) return <SegmentMenu key={`${menu.x}:${menu.y}:${menu.path}`} {...menu} />;
    if (dialog?.kind === 'newFolder') {
      return <NewFolderDialog parent={dialog.parent} pane={dialog.pane} enter={dialog.open} />;
    }
    if (dialog?.kind === 'saveProject') return <SaveProjectDialog />;
    return dialog ? <PropertiesDialog key={dialog.path} path={dialog.path} /> : null;
  }
}

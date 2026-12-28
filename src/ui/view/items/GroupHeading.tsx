import { periodName } from '#src/logic/files/groups/periodName.ts';
import type { GroupBy } from '#src/logic/files/groups/types.ts';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';

export interface GroupHeadingProps {
  start: number | null;
  by: GroupBy;
  top: number;
  height: number;
}

/** The name of a period over the entries changed in it. */
export class GroupHeading extends AppComponent<GroupHeadingProps> {
  /** Draws the name where the list puts it. */
  render() {
    const { start, by, top, height } = this.props;
    const { key, values } = periodName(start, by, Date.now());
    return (
      <div role="row" className="group-row" style={{ top, height }}>
        <span role="rowheader" className="group-name">{this.translate(key, values as Record<string, unknown>)}</span>
      </div>
    );
  }
}

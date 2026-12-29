import { bind } from '@react-carburetor/core';
import { createRef, type ChangeEvent } from 'react';
import { AppComponent } from '#src/ui/common/AppComponent.tsx';
import { ChoiceGroup, type Choice } from '#src/ui/common/ChoiceGroup.tsx';
import { searchToken } from '#src/search/searchToken.ts';
import type { Field, PatternKind } from '#src/search/types.ts';

const KINDS: readonly Choice[] = [
  { value: 'text', label: 'kindText' },
  { value: 'mask', label: 'kindMask' },
  { value: 'regex', label: 'kindRegex' },
];

const CASE: readonly Choice[] = [{ value: 'case', label: 'matchCase' }];

export interface PatternRowProps {
  id: string;
  of: 'name' | 'content';
}

/** The text asked of a name or of the content, and how it is read. */
export class PatternRow extends AppComponent<PatternRowProps> {
  private readonly input = createRef<HTMLInputElement>();

  /** Draws the field with its switches. */
  render() {
    const { id, of } = this.props;
    const field = this.useCarburetor(this.resolve(searchToken)).searches[id].form[of];
    const label = this.translate(of === 'name' ? 'searchName' : 'searchContent');
    return (
      <div className="search-row">
        <span className="search-label">{label}</span>
        <input ref={this.input} type="text" dir="auto" aria-label={label} value={field.text} className="search-field"
          onChange={this.type} />
        <ChoiceGroup legend={this.translate('readAs')} choices={KINDS} chosen={[field.kind]} onChoose={this.kind}
          inline bare />
        <ChoiceGroup legend={this.translate('matchCase')} choices={CASE} chosen={field.matchCase ? ['case'] : []}
          onChoose={this.matchCase} inline bare />
      </div>
    );
  }

  /** The name is the first thing to type. */
  componentDidMount(): void {
    super.componentDidMount();
    if (this.props.of === 'name') this.input.current?.focus();
  }

  /** Changes part of the field. */
  private change(part: Partial<Field>): void {
    const { id, of } = this.props;
    const store = this.resolve(searchToken);
    const field = store.getData().searches[id].form[of];
    store.edit(id, { [of]: { text: field.text, kind: field.kind, matchCase: field.matchCase, ...part } });
  }

  /** Takes what is typed. */
  @bind
  private type(event: ChangeEvent<HTMLInputElement>): void {
    this.change({ text: event.target.value });
  }

  /** Another way to read the text. */
  @bind
  private kind(kind: string): void {
    this.change({ kind: kind as PatternKind });
  }

  /** Letters of another case match or not. */
  @bind
  private matchCase(): void {
    const { id, of } = this.props;
    this.change({ matchCase: !this.resolve(searchToken).getData().searches[id].form[of].matchCase });
  }
}

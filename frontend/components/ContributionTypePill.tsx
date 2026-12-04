/**
 * ContributionTypePill — a draft's contribution type as a labelled pill.
 *
 * Older server drafts carry no type (Forge did not record one before the
 * universal-pipeline decision). Those render as "Type not recorded"
 * rather than guessing — the type is only shown when it is known.
 */
import {Text} from '@modula/product-ui'
import {contributionLabel, type ContributionType} from '../../src/types.js'

export function ContributionTypePill(props: {type: ContributionType | undefined}) {
  if (props.type === undefined) return <Text variant="pill">Type not recorded</Text>
  return <Text variant="pill">{contributionLabel(props.type)}</Text>
}

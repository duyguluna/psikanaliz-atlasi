# Data dictionary — Atlas of the History of Psychoanalysis (English CSV set)

Version 0.9.7-preview-preview. These files are an English rendering of `data/atlas.json` (UTF-8 with BOM for Excel). Ids are identical to the Turkish files in `data/export/`, so the two sets can be joined. List fields are separated by ` ; `. Licence: CC BY 4.0. Meaning and limits: `site/yontem.en.html`.

## Common fields
| field | meaning |
|---|---|
| `id` | Record id. Connection ids (`w2-N`, `k6-N`…) may change between builds; cite a connection by source + target + type + start. |
| `sources` | Ids of entries in `bibliography.csv` |
| `source_count`, `source_types` | Number and kinds of sources (academic, encyclopedia, archive, institutional, publisher, personal, wikipedia, primary, other) |
| `status` | `verified` = the main claim was checked on at least one secondary source page (not page-level verification against primary sources); `draft` = could not be confirmed |
| `confidence` | `high` sources agree / official record; `medium` single source or minor differences; `disputed` sources conflict or the claim is only partly confirmed |
| `web_sources` | Web addresses opened to check the record |
| `note` | Source note: evidence, conflicts, decisions; ends with a `Checks:` line (source page date, second source, date added, single source, Wikipedia only) |
| dates | `YYYY`, `YYYY-MM` or `YYYY-MM-DD`; `~` = approximate |

## people.csv
`name`, `birth`, `death`, `birth_place`, `death_place`, `roles`, `summary`, `contribution` and `concepts` (from the IDP or the record's sources; `contribution_source`), `centres` (city and start–end years; the start is usually the first documented year in the atlas, not necessarily the year of moving), `gender` and `gender_source`, `wikidata`, `viaf`, `gnd` (external identifiers: Wikidata item, VIAF and GND authority records; matched by Wikipedia link or by name plus birth/death year, ambiguous cases decided by the editor). Living people: only published professional information; no birth dates beyond the year.

## institutions.csv
`name`, `type` (society, institute, journal, clinic, group, school, nursery, publisher), `city`, `founded`, `closed`.

## texts.csv
`title` (established English title, original in brackets), `original_title`, `authors` (people ids), `year`, `type`.

## events.csv
`name`, `date`, `end`, `city`, `type`, `participants` (people or institution ids).

## connections.csv
`source`, `target` (people or institution ids), `type`: analysis (analyst → analysand), teaching (teacher → student), supervision, treatment (physician → patient), collaboration, break, influence, translation (author → translator), family, membership and founder (person → institution); `start`, `end`.

## bibliography.csv
`reference` (descriptive wording in English; titles, authors and quotations as in the original), `urls`, `doi`.

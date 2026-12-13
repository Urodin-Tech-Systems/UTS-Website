import * as migration_20261211_234826 from './20261211_234826'
import * as migration_20261212_174951_add_brief_content_fields from './20261212_174951_add_brief_content_fields'
import * as migration_20261213_063703_add_rate_limits from './20261213_063703_add_rate_limits'
import * as migration_20261213_172205_add_organisation_owner from './20261213_172205_add_organisation_owner'

export const migrations = [
  {
    up: migration_20261211_234826.up,
    down: migration_20261211_234826.down,
    name: '20261211_234826',
  },
  {
    up: migration_20261212_174951_add_brief_content_fields.up,
    down: migration_20261212_174951_add_brief_content_fields.down,
    name: '20261212_174951_add_brief_content_fields',
  },
  {
    up: migration_20261213_063703_add_rate_limits.up,
    down: migration_20261213_063703_add_rate_limits.down,
    name: '20261213_063703_add_rate_limits',
  },
  {
    up: migration_20261213_172205_add_organisation_owner.up,
    down: migration_20261213_172205_add_organisation_owner.down,
    name: '20261213_172205_add_organisation_owner',
  },
]

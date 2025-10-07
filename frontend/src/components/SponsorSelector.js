// SponsorSelector.js
import React from 'react';
import { Select } from 'antd';

const sponsorOptions = [
  { value: 'sponsor1', label: 'Sponsor 1' },
  { value: 'sponsor2', label: 'Sponsor 2' },
  { value: 'sponsor3', label: 'Sponsor 3 (dummy)' },
  { value: 'sponsor4', label: 'Sponsor 4 (dummy)' },
];

const SponsorSelector = ({ sponsor, setSponsor }) => (
  <Select
    value={sponsor}
    style={{ width: 220, marginBottom: 18 }}
    options={sponsorOptions}
    onChange={setSponsor}
    placeholder="Select Sponsor"
  />
);

export default SponsorSelector;

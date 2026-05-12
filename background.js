// FocusGuard Background Service Worker

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Check if a site should be blocked right now based on schedules
function isSiteBlockedNow(site) {
  if (!site.enabled) return false;
  
  // If no schedules, block always
  if (!site.schedules || site.schedules.length === 0) return true;

  const now = new Date();
  const currentDay = DAYS[now.getDay()];
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return site.schedules.some(schedule => {
    if (!schedule.days.includes(currentDay)) return false;
    const [startH, startM] = schedule.startTime.split(':').map(Number);
    const [endH, endM] = schedule.endTime.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    return currentMinutes >= startMinutes && currentMinutes < endMinutes;
  });
}

// Update declarativeNetRequest rules based on current time
async function updateBlockingRules() {
  const data = await chrome.storage.local.get('sites');
  const sites = data.sites || [];
  
  // Remove all existing dynamic rules
  const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
  const removeIds = existingRules.map(r => r.id);

  const addRules = [];
  let ruleId = 1;

  for (const site of sites) {
    if (isSiteBlockedNow(site)) {
      const domain = site.domain.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
      addRules.push({
        id: ruleId++,
        priority: 1,
        action: {
          type: 'redirect',
          redirect: {
            extensionPath: '/blocked.html'
          }
        },
        condition: {
          urlFilter: `||${domain}`,
          resourceTypes: ['main_frame']
        }
      });
    }
  }

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: removeIds,
    addRules: addRules
  });
}

// Listen for storage changes to re-evaluate rules
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.sites) {
    updateBlockingRules();
  }
});

// Set up periodic alarm to re-check schedules every minute
chrome.alarms.create('checkSchedule', { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'checkSchedule') {
    updateBlockingRules();
  }
});

// On install/startup
chrome.runtime.onInstalled.addListener(() => {
  updateBlockingRules();
});

chrome.runtime.onStartup.addListener(() => {
  updateBlockingRules();
});

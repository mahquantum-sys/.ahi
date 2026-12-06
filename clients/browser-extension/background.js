const base="https://ahi-network.mahquantum-c4c.workers.dev";
chrome.omnibox.onInputEntered.addListener((text)=>{const name=text.trim().toLowerCase();if(!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+ahi$/.test(name)||name.length>253)return;chrome.tabs.create({url:base+'/open?name='+encodeURIComponent(name)});});

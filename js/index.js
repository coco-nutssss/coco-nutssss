const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJnYW1lSWQiOiIxMTM5IiwiaWF0IjoxNzk1MDczNzk2LCJleHAiOjE3OTY4MDE3OTZ9.BPSSnrJOLM1ppwfEXc3a-ieLHbkGaQ4p6y15WLrvff8";
const myHeaders = new Headers();
myHeaders.append("Authorization", "Bearer " + token);

const requestOptions = {
    method: 'GET',
    headers: myHeaders,
    redirect: 'follow'
    };

fetch("https://coco-nutssss-production.up.railway.app/api/events?game_id=1798")
    .then(response => response.json()) 
    .then(result => {
        console.log("获取到的数据:", result);
        
        const events = Array.isArray(result) ? result : (result.data || []);
        
        let html = "";

        //遍历所有比赛项目
        events.forEach(e => {
            html += `<a href="results.html?id=${e.id}&eventName=${e.name}&gameName=${e.gameName}">
                    <div class="match-name">${e.gameName}</div>
                    <div class="match-info">比赛名称：${e.name}</div>
                    <div class="match-info">结束时间：${e.finishdate || '—'}</div>
                    <div class="match-info2">状态：${e.isfinished ? '已结束' : '进行中'}</div>
                </a>`;
        });
        document.getElementById('matchList').innerHTML = html || '<p>暂无赛事数据</p>';
        
        let input = document.getElementsByTagName('input')[0];
        let but = document.getElementsByTagName('button')[0];
        but.onclick = function(){
            //搜索框
            let kw = input.value.trim();
            if(kw === ''){
                document.getElementById('matchList').innerHTML = html || '<p>暂无赛事数据</p>';
                return;
            }
            let str = '';
            //显示所有搜索到的比赛项目
            events.forEach(e => {
                if(e.name.includes(kw) || String(e.id).includes(kw)){
                    str += `<a href="results.html?id=${e.id}&eventName=${e.name}&gameName=${e.gameName}">
                    <div class="match-name">${e.gameName}</div>
                    <div class="match-info">比赛名称：${e.name}</div>
                    <div class="match-info">结束时间：${e.finishdate || '—'}</div>
                    <div class="match-info2">状态：${e.isfinished ? '已结束' : '进行中'}</div>
                </a>`;
                }
            });
                document.getElementById('matchList').innerHTML = str || '<p>未找到该赛事数据</p>';
            }
            
        }
    )
      
    .catch(error => console.log('error', error));
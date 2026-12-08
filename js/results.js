var myHeaders = new Headers();
        myHeaders.append("Authorization", "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJnYW1lSWQiOiIxMTM5IiwiaWF0IjoxNzk1MDczNzk2LCJleHAiOjE3OTY4MDE3OTZ9.BPSSnrJOLM1ppwfEXc3a-ieLHbkGaQ4p6y15WLrvff8");

        var requestOptions = {
        method: 'GET',
        headers: myHeaders,
        redirect: 'follow'
        };

        fetch("https://coco-nutssss-production.up.railway.app/?game_id=1798&id=4788", requestOptions)
        .then(response => response.json())
        .then(result => {
            const allresult = result.players;
            console.log(allresult);

            //获取网址上的参数
            const params = new URLSearchParams(window.location.search);

            const eventId = params.get('id'); // 4788
            const eventName = params.get('eventName'); // 马拉松
            const gameName = params.get('gameName'); // 杭州马拉松（培训）
            console.log(eventId);
            console.log(eventName);
            console.log(gameName);

            const getBib  = item => String(item.bib  ?? '');
            const getName = item => String(item.name ?? '');
            const getFoul = item => String(item.foul ?? '');
            const getGroup = item => String(item.group ?? '');
            const getTimee = item => String(item.results.at(-1) ?? '');
            const getTimes = item => String(item.results[0] ?? '');

            //网页标题
            document.getElementsByClassName('logo')[0].innerHTML = gameName + eventName;

            let searchBtn = document.getElementsByClassName('search-btn')[0];
            let resultDetail = document.getElementsByClassName('result-detail')[0];

            //点击搜索按钮
            searchBtn.onclick = function(){
                let bib = document.getElementById("input-bib").value.trim();
                let name = document.getElementById("input-name").value.trim();
                
                //判断参赛号和名字是否匹配
                const arr = allresult.find(item => getBib(item) === bib && getName(item) === name);

                //调整tick时间格式
                let result = function(tick){
                    let realtime = (tick)/10000000;
                    let hour = Math.floor(realtime/3600);
                    let minu = Math.floor((realtime%3600)/60);
                    let sec =  Math.floor(realtime%60);
                    // padStart(2, '0') 意思是如果字符串长度不够2，就在前面补 '0'
                    let shour = String(hour).padStart(2, '0');
                    let sminu = String(minu).padStart(2, '0');
                    let ssec = String(sec).padStart(2, '0');
                    return `${shour}:${sminu}:${ssec}`;
                }
                
                //判断输入的参赛号和名字是否匹配
                if(bib == '' || name == ''){
                    resultDetail.innerHTML = "请输入参赛号和名字";
                }
                else if(!arr){
                    resultDetail.innerHTML = "参赛号和名字不匹配，未找到该选手";
                }
                //匹配则显示
                else{
                    let times = getTimes(arr);
                    let timee = getTimee(arr);
                    let time = result(timee - times);
                    let foul = getFoul(arr);
                    if(foul === 'Normal'){
                        foul = '正常';
                    }
                    //基础信息
                    resultDetail.innerHTML=`
                        <div class="match-item">
                            <div class="match-name">${getName(arr)}</div>
                            <div class="match-info">参赛号：${getBib(arr)}</div>
                            <div class="match-info">状态：${foul}</div>
                            <div class="match-info">组别：${getGroup(arr)}</div>
                            <div class="match-info">净时间：${time}</div>
                            <button class="detail-res">详细成绩</button>
                        </div>`;
                    
                    //显示'详细成绩'按钮
                    let resbtu = document.getElementsByClassName('detail-res')[0];
                    resbtu.style.display = 'block';

                    //详细成绩
                    resbtu.onclick = function(){
                        fetch(`https://coco-nutssss.github.io/api/athlete-detail?id=${eventId}&bib=${bib}`, requestOptions)
                        .then(res => res.json())
                        .then(detailData => {
                            console.log(detailData);
                            const segments = detailData.data.segments;
                            const segPace = detailData.data.segmentPaces;

                            //显示表格
                            const table = document.getElementsByClassName('res-table')[0];
                            table.style.display = 'table';

                            let html = `<thead>
                                            <tr>
                                                <th>点位</th>
                                                <th>分段用时</th>
                                                <th>总时长</th>
                                                <th>分段配速</th>
                                            </tr>
                                        </thead>
                                        <tbody>`;
                            //遍历各个点位成绩
                            segments.forEach(e => {
                                const segTime = e.segmentTime ? result(e.segmentTime) : '--';
                                const totalTime = e.timeSpan ? e.timeSpan : '--';
                                const segPace = e.segmentPace ? e.segmentPace : '--';
                                let pace;
                                if(segPace != '--'){
                                    let dec = segPace % 1;
                                    let int = segPace / 1;
                                    pace = int + dec * 0.6;
                                    pace = Math.floor(pace * 100) / 100;
                                    html +=`<tr>
                                                <td>${e.positionName}</td>
                                                <td>${segTime}</td>
                                                <td>${totalTime}</td>   
                                                <td>${pace}km/h</td>
                                            </tr>`;
                                }
                                else{
                                    html +=`<tr>
                                                <td>${e.positionName}</td>
                                                <td>${segTime}</td>
                                                <td>${totalTime}</td>   
                                                <td>--</td>
                                            </tr>`;
                                }
                            });
                            html += `</body>`;
                            table.innerHTML = html;
                        });
                    }
                }
            }
        })
        .catch(error => console.log('error', error));
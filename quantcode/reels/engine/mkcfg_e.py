import json
K='E';ACC=["#60a5fa","#f87171","#14b8a6","#f87171","#14b8a6"]
scenes=[];words=[];t=0.0
for i in range(5):
    v=json.load(open(f"reels/{K}/v{i+1}.json"));d=v["dur"]
    scenes.append({"id":f"{K}{i+1}","start":round(t,3),"dur":d,"accent":ACC[i],"k":{4:{"c2":2.2,"h":3.6,"n":4.0}} .get(i,{})})
    for w in v["words"]: words.append({"w":w["w"],"s":round(t+w["s"],3),"e":round(t+w["s"]+w["d"],3)})
    t+=d
json.dump({"scenes":scenes,"words":words,"total":round(t,3),"fps":30},open(f"reels/{K}/cfg.json","w"),ensure_ascii=False)
print("total",round(t,2),[round(s["dur"],1) for s in scenes])

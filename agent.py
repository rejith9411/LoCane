from langchain.llms import Ollama
from langchain import PromptTemplate, LLMChain

llm = Ollama(model="llama3")

template = "User request: {request}\nPlan steps to assign a volunteer."
prompt = PromptTemplate(template=template, input_variables=["request"])

chain = LLMChain(llm=llm, prompt=prompt)

def run_agent(user_text):
    response = chain.run(request=user_text)
    print("Agent response:", response)
    return response
